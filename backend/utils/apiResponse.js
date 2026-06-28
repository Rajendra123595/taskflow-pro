const sendSuccess = (res, data, statusCode = 200, meta = {}) => {
  res.status(statusCode).json({ success: true, data, ...meta });
};

const sendPaginated = (res, data, pagination) => {
  res.status(200).json({ success: true, data, pagination });
};

const sendError = (res, message, statusCode = 400, errors = null) => {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  res.status(statusCode).json(body);
};

module.exports = { sendSuccess, sendPaginated, sendError };
