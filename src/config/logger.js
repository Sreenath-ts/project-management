const log = (level, message, meta = {}) => {
  const payload = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...meta
  };
  // Structured JSON logs for easier parsing in runtime/containers.
  console.log(JSON.stringify(payload));
};

module.exports = {
  info: (message, meta) => log('info', message, meta),
  error: (message, meta) => log('error', message, meta)
};
