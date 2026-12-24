export function validateRequired(values, fields) {
  const errors = {};
  for (const field of fields) {
    const value = values[field];
    if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '') || (Array.isArray(value) && value.length === 0)) {
      errors[field] = 'This field is required';
    }
  }
  return errors;
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
