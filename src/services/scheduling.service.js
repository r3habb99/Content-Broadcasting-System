const pool = require("../config/db");

exports.getLiveContent = async (teacherId) => {
  // 1. Get all eligible content
  const result = await pool.query(
    `
    SELECT c.*, cs.duration, cs.rotation_order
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

  // ❌ Case 1: No content
  if (contents.length === 0) {
    return null;
  }

  // 2. Group by subject
  const subjectMap = {};

  for (let item of contents) {
    if (!subjectMap[item.subject]) {
      subjectMap[item.subject] = [];
    }
    subjectMap[item.subject].push(item);
  }

  // 3. Apply rotation per subject
  const now = Date.now();
  const activeContents = [];

  for (let subject in subjectMap) {
    const subjectContents = subjectMap[subject];

    // Remove items without duration
    const validContents = subjectContents.filter(c => c.duration);

    if (validContents.length === 0) continue;

    // Total cycle duration
    const totalDuration = validContents.reduce(
      (sum, c) => sum + c.duration,
      0
    );

    // Current minute cycle
    const elapsedMinutes = Math.floor(now / 1000 / 60) % totalDuration;

    let cumulative = 0;
    let active = null;

    for (let content of validContents) {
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

  // Case 2: No active content after filtering
  if (activeContents.length === 0) {
    return null;
  }

  // Return ONE content (simple strategy)
  return activeContents[0];
};

// “Currently rotation is based on system time, but can be improved using:”

// Redis caching
// Precomputed schedule
// Worker queues