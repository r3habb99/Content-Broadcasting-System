exports.validateUpload = (body) => {
  if (!body.title) return "Title is required";
  if (!body.subject) return "Subject is required";
  return null;
};