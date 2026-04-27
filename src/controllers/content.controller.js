const { contentService, schedulingService } = require("../services");

// Upload Content
exports.uploadContent = async (req, res) => {
  try {
    const {
      title,
      description,
      subject,
      start_time,
      end_time,
      duration,
    } = req.body;

    const content = await contentService.uploadContent({
      title,
      description,
      subject,
      file: req.file,
      uploadedBy: req.user.id,
      startTime: start_time,
      endTime: end_time,
      duration,
    });

    res.json({
      success: true,
      message: "Content uploaded, pending approval",
      data: content,
    });
  } catch (err) {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({ success: false, message: err.message });
  }
};

// Get all pending content (with pagination and optional filters)
exports.getPendingContent = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const subject = req.query.subject ? req.query.subject.trim() : null;
    const teacherId = req.query.teacherId
      ? parseInt(req.query.teacherId, 10)
      : null;

    const result = await contentService.getPendingContent({
      page,
      limit,
      subject,
      teacherId,
    });

    res.json({
      success: true,
      message: "Pending content retrieved",
      data: result.data,
      pagination: result.pagination,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Approve content
exports.approveContent = async (req, res) => {
  try {
    const { id } = req.params;

    const content = await contentService.approveContent({
      contentId: id,
      approvedBy: req.user.id,
    });

    res.json({
      success: true,
      message: "Content approved",
      data: content,
    });
  } catch (err) {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({ success: false, message: err.message });
  }
};

// Reject content
exports.rejectContent = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const content = await contentService.rejectContent({
      contentId: id,
      reason,
    });

    res.json({
      success: true,
      message: "Content rejected",
      data: content,
    });
  } catch (err) {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({ success: false, message: err.message });
  }
};

// Get Live Content (Public API)
exports.getLiveContent = async (req, res) => {
  try {
    const { teacherId } = req.params;

    // Edge case: invalid teacherId
    if (!teacherId || isNaN(parseInt(teacherId, 10))) {
      return res.json({
        success: true,
        message: "Invalid teacher ID",
        data: null,
      });
    }

    const content = await schedulingService.getLiveContent(parseInt(teacherId, 10));

    if (!content) {
      return res.json({
        success: true,
        message: "No content currently broadcasting",
        data: null,
      });
    }

    res.json({
      success: true,
      message: "Live content retrieved",
      data: content,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};