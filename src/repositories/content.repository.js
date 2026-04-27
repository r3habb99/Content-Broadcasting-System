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

exports.createSchedule = async ({ contentId, rotationOrder, duration }) => {
  const result = await pool.query(
    `INSERT INTO content_schedule (content_id, rotation_order, duration)
     VALUES ($1, $2, $3) RETURNING *`,
    [contentId, rotationOrder, duration]
  );
  return result.rows[0];
};

exports.findPendingContent = async ({ page = 1, limit = 10 }) => {
  const offset = (page - 1) * limit;

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM content WHERE status = 'pending'`
  );
  const total = parseInt(countResult.rows[0].count, 10);

  const result = await pool.query(
    `SELECT c.*, u.name as teacher_name
     FROM content c
     JOIN users u ON c.uploaded_by = u.id
     WHERE c.status = 'pending'
     ORDER BY c.created_at DESC
     LIMIT $1 OFFSET $2`,
    [limit, offset]
  );

  return {
    data: result.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

exports.findById = async (id) => {
  const result = await pool.query(
    "SELECT * FROM content WHERE id = $1",
    [id]
  );
  return result.rows[0] || null;
};

exports.approveContent = async ({ contentId, approvedBy }) => {
  const result = await pool.query(
    `UPDATE content
     SET status = 'approved',
         approved_by = $1,
         approved_at = NOW()
     WHERE id = $2
     RETURNING *`,
    [approvedBy, contentId]
  );
  return result.rows[0];
};

exports.rejectContent = async ({ contentId, reason }) => {
  const result = await pool.query(
    `UPDATE content
     SET status = 'rejected',
         rejection_reason = $1
     WHERE id = $2
     RETURNING *`,
    [reason, contentId]
  );
  return result.rows[0];
};

exports.findLiveContentByTeacher = async (teacherId) => {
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
  return result.rows;
};