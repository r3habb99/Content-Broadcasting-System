const contentRepository = require("../repositories/content.repository");

exports.getLiveContent = async (teacherId) => {
  // 1. Fetch eligible content via repository
  const contents = await contentRepository.findLiveContentByTeacher(teacherId);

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

    // Sort by rotation order (handle missing rotation_order)
    validContents.sort(
      (a, b) => (a.rotation_order || 0) - (b.rotation_order || 0)
    );

    // Calculate total duration
    const totalDuration = validContents.reduce(
      (sum, c) => sum + c.duration,
      0
    );

    if (totalDuration === 0) continue;

    // Find earliest start_time
    const startTime = Math.min(
      ...validContents.map((c) => new Date(c.start_time).getTime())
    );

    if (!startTime) continue;

    const now = Date.now();

    // Core rotation logic: elapsed time determines which content is active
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

  // Deterministic subject selection: sort alphabetically by subject
  activeContents.sort((a, b) => a.subject.localeCompare(b.subject));

  const selected = activeContents[0];

  // Return rich response with proper file_url
  return {
    id: selected.id,
    title: selected.title,
    subject: selected.subject,
    file_url: `${process.env.BASE_URL || "http://localhost:5000"}${selected.file_path}`,
  };
};