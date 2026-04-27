const pool = require("../config/db");

exports.getLiveContent = async (teacherId) => {
  // 1. Fetch eligible content
  const result = await pool.query(
    `
    SELECT 
      c.id,
      c.title,
      c.subject,
      c.file_path,
      c.start_time,
      c.end_time,
      cs.duration,
      cs.rotation_order
    FROM content c
    LEFT JOIN content_schedule cs ON c.id = cs.content_id
    WHERE c.uploaded_by = $1
      AND c.status = 'approved'
      AND c.start_time IS NOT NULL
      AND c.end_time IS NOT NULL
      AND c.start_time <= NOW()
      AND c.end_time >= NOW()
    ORDER BY c.subject, cs.rotation_order ASC
    `,
    [teacherId]
  );

  const contents = result.rows;

  // Case 1: No content
  if (!contents.length) {
    return null;
  }

  // 2. Group by subject
  const subjectMap = {};

  for (const item of contents) {
    if (!subjectMap[item.subject]) {
      subjectMap[item.subject] = [];
    }
    subjectMap[item.subject].push(item);
  }

  const activeContents = [];

  // 3. Apply rotation per subject
  for (const subject in subjectMap) {
    const subjectContents = subjectMap[subject];

    // Filter only contents with duration
    const validContents = subjectContents.filter(
      (c) => c.duration && c.duration > 0
    );

    if (!validContents.length) continue;

    // Sort by rotation order
    validContents.sort((a, b) => a.rotation_order - b.rotation_order);

    // Calculate total duration
    const totalDuration = validContents.reduce(
      (sum, c) => sum + c.duration,
      0
    );

    if (totalDuration === 0) continue;

    // Find earliest start_time (important fix)
    const startTime = Math.min(
      ...validContents.map((c) => new Date(c.start_time).getTime())
    );

    if (!startTime) continue;

    const now = Date.now();

    // Core rotation logic (corrected)
    const elapsedMinutes =
      Math.floor((now - startTime) / 1000 / 60) % totalDuration;

    let cumulative = 0;
    let active = null;

    for (const content of validContents) {
      cumulative += content.duration;

      if (elapsedMinutes < cumulative) {
        active = content;
        break;
      }
    }

    if (active) {
      activeContents.push(active);
    }
  }

  // Case 2: No active content
  if (!activeContents.length) {
    return null;
  }

  // Return ONE content (as per requirement)
  return {
    id: activeContents[0].id,
    title: activeContents[0].title,
    subject: activeContents[0].subject,
    file_url: `${process.env.BASE_URL || "http://localhost:5000"}/${activeContents[0].file_path}`,
  };
};