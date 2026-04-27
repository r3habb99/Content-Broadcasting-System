const { contentRepository } = require("../repositories");

exports.uploadContent = async ({ title, description, subject, file, uploadedBy, startTime, endTime, duration }) => {
  // Validation
  if (!title || !subject) {
    const error = new Error("Title and subject are required");
    error.statusCode = 400;
    throw error;
  }

  if (!file) {
    const error = new Error("File is required");
    error.statusCode = 400;
    throw error;
  }

  // Store file_url instead of raw path
  const fileUrl = `/uploads/${file.filename}`;

  const content = await contentRepository.createContent({
    title,
    description,
    subject,
    file_path: fileUrl,
    file_type: file.mimetype,
    file_size: file.size,
    uploaded_by: uploadedBy,
    start_time: startTime,
    end_time: endTime,
  });

  // Insert scheduling if duration provided
  if (duration) {
    await contentRepository.createSchedule({
      contentId: content.id,
      rotationOrder: 1,
      duration: parseInt(duration, 10),
    });
  }

  return content;
};

exports.getPendingContent = async ({ page, limit, subject, teacherId }) => {
  return contentRepository.findPendingContent({
    page,
    limit,
    subject,
    teacherId,
  });
};

exports.approveContent = async ({ contentId, approvedBy }) => {
  const content = await contentRepository.findById(contentId);

  if (!content) {
    const error = new Error("Content not found");
    error.statusCode = 404;
    throw error;
  }

  if (content.status !== "pending") {
    const error = new Error("Content already processed");
    error.statusCode = 400;
    throw error;
  }

  return contentRepository.approveContent({ contentId, approvedBy });
};

exports.rejectContent = async ({ contentId, reason }) => {
  if (!reason) {
    const error = new Error("Rejection reason is required");
    error.statusCode = 400;
    throw error;
  }

  const content = await contentRepository.findById(contentId);

  if (!content) {
    const error = new Error("Content not found");
    error.statusCode = 404;
    throw error;
  }

  if (content.status !== "pending") {
    const error = new Error("Content already processed");
    error.statusCode = 400;
    throw error;
  }

  return contentRepository.rejectContent({ contentId, reason });
};
