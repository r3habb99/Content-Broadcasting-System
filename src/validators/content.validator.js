exports.validateUpload = (body) => {
  if (!body.title || !body.title.trim()) return "Title is required";
  if (!body.subject || !body.subject.trim()) return "Subject is required";
  if (body.start_time && body.end_time) {
    const start = new Date(body.start_time);
    const end = new Date(body.end_time);
    if (isNaN(start.getTime())) return "Invalid start_time format";
    if (isNaN(end.getTime())) return "Invalid end_time format";
    if (start >= end) return "start_time must be before end_time";
  }
  if (body.duration && (isNaN(body.duration) || parseInt(body.duration, 10) <= 0)) {
    return "Duration must be a positive number (in minutes)";
  }
  return null;
};