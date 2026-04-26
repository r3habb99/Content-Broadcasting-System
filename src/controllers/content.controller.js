const pool = require("../config/db");
const schedulingService = require("../services/scheduling.service");

//Upload Content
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

    // Validation
    if (!title || !subject) {
      return res.status(400).json({ message: "Title and subject required" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "File required" });
    }

    const result = await pool.query(
      `INSERT INTO content 
      (title, description, subject, file_path, file_type, file_size, uploaded_by, start_time, end_time)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING *`,
      [
        title,
        description,
        subject,
        req.file.path,
        req.file.mimetype,
        req.file.size,
        req.user.id,
        start_time,
        end_time,
      ]
    );

    const content = result.rows[0];

    // Insert scheduling
    if (duration) {
      await pool.query(
        `INSERT INTO content_schedule (content_id, rotation_order, duration)
         VALUES ($1, $2, $3)`,
        [content.id, 1, duration] // simple start (can improve later)
      );
    }

    res.json({
      message: "Content uploaded, pending approval",
      content,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all pending content
exports.getPendingContent = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, u.name as teacher_name
       FROM content c
       JOIN users u ON c.uploaded_by = u.id
       WHERE c.status = 'pending'
       ORDER BY c.created_at DESC`
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// Approve content
exports.approveContent = async (req, res) => {
  try {
    const { id } = req.params;

    const contentRes = await pool.query(
      "SELECT * FROM content WHERE id = $1",
      [id]
    );

    if (contentRes.rows.length === 0) {
      return res.status(404).json({ message: "Content not found" });
    }

    const content = contentRes.rows[0];

    if (content.status !== "pending") {
      return res.status(400).json({ message: "Content already processed" });
    }

    const result = await pool.query(
      `UPDATE content
       SET status = 'approved',
           approved_by = $1,
           approved_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [req.user.id, id]
    );

    res.json({
      message: "Content approved",
      content: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// Reject content
exports.rejectContent = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({ message: "Rejection reason required" });
    }

    const contentRes = await pool.query(
      "SELECT * FROM content WHERE id = $1",
      [id]
    );

    if (contentRes.rows.length === 0) {
      return res.status(404).json({ message: "Content not found" });
    }

    const content = contentRes.rows[0];

    if (content.status !== "pending") {
      return res.status(400).json({ message: "Content already processed" });
    }

    const result = await pool.query(
      `UPDATE content
       SET status = 'rejected',
           rejection_reason = $1
       WHERE id = $2
       RETURNING *`,
      [reason, id]
    );

    res.json({
      message: "Content rejected",
      content: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get Live Content
exports.getLiveContent = async (req, res) => {
  try {
    const { teacherId } = req.params;

    const content = await schedulingService.getLiveContent(teacherId);

    if (!content) {
      return res.json({ message: "No content available" });
    }

    res.json({
      id: content.id,
      title: content.title,
      subject: content.subject,
      file_path: content.file_path,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};