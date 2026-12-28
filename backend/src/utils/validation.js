const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

function isValidObjectId(id) {
  return typeof id === 'string' && OBJECT_ID_PATTERN.test(id);
}

function pick(source, fields) {
  const result = {};
  fields.forEach((field) => {
    if (source && source[field] !== undefined) {
      result[field] = source[field];
    }
  });
  return result;
}

module.exports = { isValidObjectId, pick };
