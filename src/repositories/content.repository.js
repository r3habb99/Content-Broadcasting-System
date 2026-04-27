const pool = require("../config/db");

exports.createContent = async (data) => {
  const query = `
    INSERT INTO content
    (title, description, subject, file_path, file_type, file_size, uploaded_by, start_time, end_time)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
    RETURNING *`;

  const values = [
    data.title,
    data.description,
    data.subject,
    data.file_path,
    data.file_type,
    data.file_size,
    data.uploaded_by,
    data.start_time,
    data.end_time,
  ];

  const res = await pool.query(query, values);
  return res.rows[0];
};