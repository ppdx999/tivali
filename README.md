# Tivali(TIny VALIdator)

A minimal, single-file JavaScript schema validator with a functional, composable API.

## Features

- **Minimal**: Single file implementation with no dependencies
- **Composable**: Chain validation rules with a fluent API
- **Type-safe**: Designed to be easily extended with TypeScript
- **Functional**: Higher-order functions for complex validation logic

## Installation

Simply copy the validator file into your project:

```bash
# Copy the validator
cp tivali.js your-project/
```

## Usage

```javascript
import { string, number, boolean, literal, regex, object, array, union, optional } from './tivali.js';

// Basic types
const nameSchema = string().min(1).max(100);
const ageSchema = number().min(0).max(150);
const isActiveSchema = boolean();

// Literals
const roleSchema = literal('admin');

// Regular expressions
const emailSchema = regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);

// Objects
const userSchema = object({
  name: string().min(1),
  age: number().min(0),
  email: regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/),
  role: optional(literal('admin'))
});

// Arrays
const numbersSchema = array(number());
const usersSchema = array(userSchema);

// Unions
const idSchema = union(string(), number());

// Complex compositions
const optionalEmailSchema = union(
  optional(string().min(1).max(100)),
  regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
);

// Validate data
const result = userSchema.validate({
  name: 'John',
  age: -1,
  email: 'john@example.com'
});

if (result.errors) {
  console.log('Validation failed at:', result.errors);
  // Validation failed at: [ 'age' ]
  if (result.errors.length > 0) {
    const key = result.errors[0];
    console.log(`Value of '${key}' is ${result.value[key]}`);
    // Value of 'age' is -1
  }
  return;
}
```

## API Reference

### Basic Types

#### `string()`
Creates a string validator.

**Methods:**
- `.min(length)` - Minimum string length
- `.max(length)` - Maximum string length
- `.validate(value)` - Validates the value

```javascript
const schema = string().min(3).max(10);
schema.validate('hello'); // { value: 'hello' }
```

#### `number()`
Creates a number validator.

**Methods:**
- `.min(value)` - Minimum value
- `.max(value)` - Maximum value
- `.validate(value)` - Validates the value

```javascript
const schema = number().min(0).max(100);
schema.validate(50); // { value: 50 }
```

#### `boolean()`
Creates a boolean validator.

```javascript
const schema = boolean();
schema.validate(true); // { value: true }
```

### Advanced Types

#### `literal(value)`
Matches an exact value.

```javascript
const schema = literal('admin');
schema.validate('admin'); // { value: 'admin' }
schema.validate('user'); // { errors: [...] }
```

#### `regex(pattern)`
Validates a string against a regular expression.

```javascript
const schema = regex(/^\d{3}-\d{4}$/);
schema.validate('123-4567'); // { value: '123-4567' }
```

#### `object(shape)`
Validates an object with a defined shape.

```javascript
const schema = object({
  name: string(),
  age: number()
});
schema.validate({ name: 'John', age: 30 }); // { value: {...} }
```

#### `array(itemSchema)`
Validates an array where all items match the given schema.

```javascript
const schema = array(number());
schema.validate([1, 2, 3]); // { value: [1, 2, 3] }
```

### Composition

#### `union(...schemas)`
Validates if the value matches any of the provided schemas.

```javascript
const schema = union(string(), number());
schema.validate('hello'); // { value: 'hello' }
schema.validate(42); // { value: 42 }
```

#### `optional(schema)`
Makes a schema optional (allows `undefined` or `null`).

```javascript
const schema = optional(string());
schema.validate(undefined); // { value: undefined }
schema.validate('hello'); // { value: 'hello' }
```

## Validation Result

All validators return a result object:

```javascript
// Success
{
  value: <validated value>
}

// Failure
{
  errors: string[] // empty array for primitive errors, non-empty for nested errors
}
```

The error format is minimal and consistent:
- **Always returns `errors: string[]`** when validation fails
- **Primitives** (string, number, boolean, etc.): `errors: []` (empty array)
- **Objects/Arrays with nested errors**: `errors: string[]` (array of failed paths)
  - Object paths: space-separated (e.g., `'user age'`, `'profile email'`)
  - Array indices: numeric strings (e.g., `'0'`, `'2'`)
  - Combined: `'items 0 name'` means `items[0].name` failed

### Usage Examples

```javascript
// Primitive validation
const result = string().min(3).validate('ab');
if (result.errors) {
  // errors === []
  console.log('String validation failed');
}

// Object validation
const userSchema = object({
  name: string().min(1),
  age: number().min(0),
  profile: object({
    email: string()
  })
});

const result = userSchema.validate({
  name: '',
  age: -1,
  profile: { email: 123 }
});

if (result.errors) {
  // errors === ['name', 'age', 'profile email']
  result.errors.forEach(path => {
    console.log(`Validation failed at: ${path}`);
  });
}

// Array validation
const schema = array(string());
const result = schema.validate(['ok', 123, 'ok', true]);

if (result.errors) {
  // errors === ['1', '3']
  result.errors.forEach(index => {
    console.log(`Item at index ${index} is invalid`);
  });
}

// Complex nested validation
const schema = array(object({ name: string() }));
const result = schema.validate([
  { name: 'John' },
  { name: 123 }
]);

if (result.errors) {
  // errors === ['1 name']
  console.log('Errors:', result.errors);
}
```

## Design Philosophy

Tivali is designed with these principles:

1. **Minimal footprint**: Single file, no dependencies
2. **Functional composition**: Validators are composable functions
3. **Immutable**: Chaining methods returns new validators
4. **Minimal errors**: Errors only indicate "where", not "why" - the schema itself describes the validation rules

## License

MIT
