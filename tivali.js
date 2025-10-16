// Tivali - Minimal JavaScript Schema Validator

// Helper to create validator objects
function createValidator(validateFn) {
  return { validate: validateFn };
}

// String validator
export function string() {
  const config = {
    minLength: null,
    maxLength: null
  };

  const validator = {
    min(length) {
      const newValidator = string();
      newValidator._config.minLength = length;
      newValidator._config.maxLength = config.maxLength;
      return newValidator;
    },
    max(length) {
      const newValidator = string();
      newValidator._config.minLength = config.minLength;
      newValidator._config.maxLength = length;
      return newValidator;
    },
    validate(value) {
      if (typeof value !== 'string') {
        return { errors: [] };
      }
      if (config.minLength !== null && value.length < config.minLength) {
        return { errors: [] };
      }
      if (config.maxLength !== null && value.length > config.maxLength) {
        return { errors: [] };
      }
      return { value };
    },
    _config: config
  };

  return validator;
}

// Number validator
export function number() {
  const config = {
    minValue: null,
    maxValue: null
  };

  const validator = {
    min(value) {
      const newValidator = number();
      newValidator._config.minValue = value;
      newValidator._config.maxValue = config.maxValue;
      return newValidator;
    },
    max(value) {
      const newValidator = number();
      newValidator._config.minValue = config.minValue;
      newValidator._config.maxValue = value;
      return newValidator;
    },
    validate(value) {
      if (typeof value !== 'number' || Number.isNaN(value)) {
        return { errors: [] };
      }
      if (config.minValue !== null && value < config.minValue) {
        return { errors: [] };
      }
      if (config.maxValue !== null && value > config.maxValue) {
        return { errors: [] };
      }
      return { value };
    },
    _config: config
  };

  return validator;
}

// Boolean validator
export function boolean() {
  return createValidator((value) => {
    if (typeof value !== 'boolean') {
      return { errors: [] };
    }
    return { value };
  });
}

// Literal validator
export function literal(expected) {
  return createValidator((value) => {
    if (value !== expected) {
      return { errors: [] };
    }
    return { value };
  });
}

// Regex validator
export function regex(pattern) {
  return createValidator((value) => {
    if (typeof value !== 'string') {
      return { errors: [] };
    }
    if (!pattern.test(value)) {
      return { errors: [] };
    }
    return { value };
  });
}

// Object validator
export function object(shape) {
  return createValidator((value) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return { errors: [] };
    }

    const errors = [];
    const result = {};

    for (const key in shape) {
      const fieldSchema = shape[key];
      const fieldValue = value[key];
      const fieldResult = fieldSchema.validate(fieldValue);

      if (fieldResult.errors) {
        if (fieldResult.errors.length === 0) {
          // Primitive error
          errors.push(key);
        } else {
          // Nested errors - prepend current key
          for (const error of fieldResult.errors) {
            errors.push(`${key} ${error}`);
          }
        }
      } else {
        result[key] = fieldResult.value;
      }
    }

    if (errors.length > 0) {
      return { errors };
    }

    return { value: result };
  });
}

// Array validator
export function array(itemSchema) {
  return createValidator((value) => {
    if (!Array.isArray(value)) {
      return { errors: [] };
    }

    const errors = [];
    const result = [];

    for (let i = 0; i < value.length; i++) {
      const itemResult = itemSchema.validate(value[i]);

      if (itemResult.errors) {
        if (itemResult.errors.length === 0) {
          // Primitive error
          errors.push(String(i));
        } else {
          // Nested errors - prepend current index
          for (const error of itemResult.errors) {
            errors.push(`${i} ${error}`);
          }
        }
      } else {
        result.push(itemResult.value);
      }
    }

    if (errors.length > 0) {
      return { errors };
    }

    return { value: result };
  });
}

// Union validator
export function union(...schemas) {
  return createValidator((value) => {
    for (const schema of schemas) {
      const result = schema.validate(value);
      if (!result.errors) {
        return result;
      }
    }
    return { errors: [] };
  });
}

// Optional validator
export function optional(schema) {
  return createValidator((value) => {
    if (value === undefined || value === null) {
      return { value };
    }
    return schema.validate(value);
  });
}
