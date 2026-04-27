exports.success = (res, data, message = "Success") => {
  res.json({ success: true, message, data });
};

exports.error = (res, message, code = 400) => {
  res.status(code).json({ success: false, message });
};