const { sendValidationError } = require('../helpers/response');

const validate = (schema, target = 'body') => (req, res, next) => {
  const payload = req[target] || {};
  const result = schema.safeParse(payload);
  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0] || 'request';
      if (!fields[key]) fields[key] = issue.message;
    }
    return sendValidationError(res, fields);
  }
  req[target] = result.data;
  return next();
};

module.exports = { validate };
