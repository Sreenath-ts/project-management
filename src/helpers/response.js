const sendJson = (res, statusCode, payload) => res.status(statusCode).json(payload);

const sendValidationError = (res, fields) => {
  return sendJson(res, 400, { error: 'validation failed', fields });
};

const sendUnauthorized = (res) => sendJson(res, 401, { error: 'unauthorized' });
const sendForbidden = (res) => sendJson(res, 403, { error: 'forbidden' });
const sendNotFound = (res) => sendJson(res, 404, { error: 'not found' });

module.exports = {
  sendJson,
  sendValidationError,
  sendUnauthorized,
  sendForbidden,
  sendNotFound
};
