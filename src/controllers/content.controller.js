const pool = require("../config/db");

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