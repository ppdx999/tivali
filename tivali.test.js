import { describe, it } from 'node:test';
import assert from 'node:assert';
import { string, number, boolean, literal, regex, object, array, union, optional } from './tivali.js';

describe('string validator', () => {
  it('validates string type', () => {
    const schema = string();
    const result = schema.validate('hello');
    assert.strictEqual(result.errors, undefined);
    assert.strictEqual(result.value, 'hello');
  });

  it('rejects non-string values', () => {
    const schema = string();
    const result = schema.validate(123);
    assert.deepStrictEqual(result.errors, []);
  });

  it('validates minimum length', () => {
    const schema = string().min(3);
    assert.strictEqual(schema.validate('hello').errors, undefined);
    assert.deepStrictEqual(schema.validate('hi').errors, []);
  });

  it('validates maximum length', () => {
    const schema = string().max(5);
    assert.strictEqual(schema.validate('hello').errors, undefined);
    assert.deepStrictEqual(schema.validate('hello world').errors, []);
  });

  it('validates min and max length', () => {
    const schema = string().min(3).max(10);
    assert.strictEqual(schema.validate('hello').errors, undefined);
    assert.deepStrictEqual(schema.validate('hi').errors, []);
    assert.deepStrictEqual(schema.validate('hello world').errors, []);
  });
});

describe('number validator', () => {
  it('validates number type', () => {
    const schema = number();
    const result = schema.validate(123);
    assert.strictEqual(result.errors, undefined);
    assert.strictEqual(result.value, 123);
  });

  it('rejects non-number values', () => {
    const schema = number();
    const result = schema.validate('123');
    assert.deepStrictEqual(result.errors, []);
  });

  it('validates minimum value', () => {
    const schema = number().min(0);
    assert.strictEqual(schema.validate(10).errors, undefined);
    assert.strictEqual(schema.validate(0).errors, undefined);
    assert.deepStrictEqual(schema.validate(-1).errors, []);
  });

  it('validates maximum value', () => {
    const schema = number().max(100);
    assert.strictEqual(schema.validate(50).errors, undefined);
    assert.strictEqual(schema.validate(100).errors, undefined);
    assert.deepStrictEqual(schema.validate(101).errors, []);
  });

  it('validates min and max value', () => {
    const schema = number().min(0).max(100);
    assert.strictEqual(schema.validate(50).errors, undefined);
    assert.deepStrictEqual(schema.validate(-1).errors, []);
    assert.deepStrictEqual(schema.validate(101).errors, []);
  });
});

describe('boolean validator', () => {
  it('validates boolean type', () => {
    const schema = boolean();
    assert.strictEqual(schema.validate(true).errors, undefined);
    assert.strictEqual(schema.validate(false).errors, undefined);
    assert.strictEqual(schema.validate(true).value, true);
    assert.strictEqual(schema.validate(false).value, false);
  });

  it('rejects non-boolean values', () => {
    const schema = boolean();
    assert.deepStrictEqual(schema.validate('true').errors, []);
    assert.deepStrictEqual(schema.validate(1).errors, []);
    assert.deepStrictEqual(schema.validate(0).errors, []);
  });
});

describe('literal validator', () => {
  it('validates exact string match', () => {
    const schema = literal('admin');
    assert.strictEqual(schema.validate('admin').errors, undefined);
    assert.strictEqual(schema.validate('admin').value, 'admin');
    assert.deepStrictEqual(schema.validate('user').errors, []);
  });

  it('validates exact number match', () => {
    const schema = literal(42);
    assert.strictEqual(schema.validate(42).errors, undefined);
    assert.deepStrictEqual(schema.validate(43).errors, []);
  });

  it('validates exact boolean match', () => {
    const schema = literal(true);
    assert.strictEqual(schema.validate(true).errors, undefined);
    assert.deepStrictEqual(schema.validate(false).errors, []);
  });
});

describe('regex validator', () => {
  it('validates string against regex pattern', () => {
    const schema = regex(/^\d{3}-\d{4}$/);
    assert.strictEqual(schema.validate('123-4567').errors, undefined);
    assert.strictEqual(schema.validate('123-4567').value, '123-4567');
    assert.deepStrictEqual(schema.validate('123').errors, []);
  });

  it('validates email pattern', () => {
    const schema = regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    assert.strictEqual(schema.validate('test@example.com').errors, undefined);
    assert.deepStrictEqual(schema.validate('invalid-email').errors, []);
  });

  it('rejects non-string values', () => {
    const schema = regex(/test/);
    assert.deepStrictEqual(schema.validate(123).errors, []);
  });
});

describe('object validator', () => {
  it('validates object shape', () => {
    const schema = object({
      name: string(),
      age: number()
    });
    const result = schema.validate({ name: 'John', age: 30 });
    assert.strictEqual(result.errors, undefined);
    assert.deepStrictEqual(result.value, { name: 'John', age: 30 });
  });

  it('rejects object with invalid field', () => {
    const schema = object({
      name: string(),
      age: number()
    });
    const result = schema.validate({ name: 'John', age: 'thirty' });
    assert.ok(Array.isArray(result.errors));
    assert.ok(result.errors.includes('age'));
  });

  it('rejects object with missing required field', () => {
    const schema = object({
      name: string(),
      age: number()
    });
    const result = schema.validate({ name: 'John' });
    assert.ok(Array.isArray(result.errors));
    assert.ok(result.errors.includes('age'));
  });

  it('validates nested objects', () => {
    const schema = object({
      user: object({
        name: string(),
        age: number()
      })
    });
    const result = schema.validate({
      user: { name: 'John', age: 30 }
    });
    assert.strictEqual(result.errors, undefined);
  });

  it('rejects non-object values', () => {
    const schema = object({ name: string() });
    assert.deepStrictEqual(schema.validate('not an object').errors, []);
    assert.deepStrictEqual(schema.validate(null).errors, []);
  });

  it('includes path in nested errors', () => {
    const schema = object({
      user: object({
        name: string(),
        age: number()
      })
    });
    const result = schema.validate({
      user: { name: 'John', age: 'invalid' }
    });
    assert.ok(Array.isArray(result.errors));
    assert.ok(result.errors.includes('user age'));
  });
});

describe('array validator', () => {
  it('validates array of numbers', () => {
    const schema = array(number());
    const result = schema.validate([1, 2, 3]);
    assert.strictEqual(result.errors, undefined);
    assert.deepStrictEqual(result.value, [1, 2, 3]);
  });

  it('validates array of strings', () => {
    const schema = array(string());
    const result = schema.validate(['a', 'b', 'c']);
    assert.strictEqual(result.errors, undefined);
  });

  it('rejects array with invalid item', () => {
    const schema = array(number());
    const result = schema.validate([1, 'two', 3]);
    assert.ok(Array.isArray(result.errors));
    assert.ok(result.errors.includes('1'));
  });

  it('validates empty array', () => {
    const schema = array(number());
    const result = schema.validate([]);
    assert.strictEqual(result.errors, undefined);
    assert.deepStrictEqual(result.value, []);
  });

  it('validates array of objects', () => {
    const schema = array(object({ name: string() }));
    const result = schema.validate([
      { name: 'John' },
      { name: 'Jane' }
    ]);
    assert.strictEqual(result.errors, undefined);
  });

  it('rejects non-array values', () => {
    const schema = array(number());
    assert.deepStrictEqual(schema.validate('not an array').errors, []);
    assert.deepStrictEqual(schema.validate(123).errors, []);
  });

  it('includes index in error path', () => {
    const schema = array(number());
    const result = schema.validate([1, 'invalid', 3]);
    assert.ok(Array.isArray(result.errors));
    assert.ok(result.errors.includes('1'));
  });
});

describe('union validator', () => {
  it('validates string or number', () => {
    const schema = union(string(), number());
    assert.strictEqual(schema.validate('hello').errors, undefined);
    assert.strictEqual(schema.validate(123).errors, undefined);
    assert.strictEqual(schema.validate('hello').value, 'hello');
    assert.strictEqual(schema.validate(123).value, 123);
  });

  it('rejects value that matches none', () => {
    const schema = union(string(), number());
    assert.deepStrictEqual(schema.validate(true).errors, []);
  });

  it('validates multiple types', () => {
    const schema = union(string(), number(), boolean());
    assert.strictEqual(schema.validate('hello').errors, undefined);
    assert.strictEqual(schema.validate(123).errors, undefined);
    assert.strictEqual(schema.validate(true).errors, undefined);
  });

  it('validates with complex schemas', () => {
    const schema = union(
      string().min(1),
      number().min(0)
    );
    assert.strictEqual(schema.validate('hello').errors, undefined);
    assert.strictEqual(schema.validate(10).errors, undefined);
    assert.deepStrictEqual(schema.validate('').errors, []);
    assert.deepStrictEqual(schema.validate(-1).errors, []);
  });
});

describe('optional validator', () => {
  it('allows undefined', () => {
    const schema = optional(string());
    const result = schema.validate(undefined);
    assert.strictEqual(result.errors, undefined);
    assert.strictEqual(result.value, undefined);
  });

  it('allows null', () => {
    const schema = optional(string());
    const result = schema.validate(null);
    assert.strictEqual(result.errors, undefined);
    assert.strictEqual(result.value, null);
  });

  it('validates provided value', () => {
    const schema = optional(string());
    assert.strictEqual(schema.validate('hello').errors, undefined);
    assert.strictEqual(schema.validate('hello').value, 'hello');
  });

  it('rejects invalid provided value', () => {
    const schema = optional(string());
    assert.deepStrictEqual(schema.validate(123).errors, []);
  });

  it('works with complex schemas', () => {
    const schema = optional(string().min(3));
    assert.strictEqual(schema.validate(undefined).errors, undefined);
    assert.strictEqual(schema.validate('hello').errors, undefined);
    assert.deepStrictEqual(schema.validate('hi').errors, []);
  });
});

describe('complex compositions', () => {
  it('validates union with optional', () => {
    const schema = union(optional(string()), number());
    assert.strictEqual(schema.validate(undefined).errors, undefined);
    assert.strictEqual(schema.validate('hello').errors, undefined);
    assert.strictEqual(schema.validate(123).errors, undefined);
  });

  it('validates object with optional fields', () => {
    const schema = object({
      name: string(),
      age: optional(number())
    });
    assert.strictEqual(schema.validate({ name: 'John' }).errors, undefined);
    assert.strictEqual(schema.validate({ name: 'John', age: 30 }).errors, undefined);
    assert.strictEqual(schema.validate({ name: 'John', age: undefined }).errors, undefined);
  });

  it('validates array of unions', () => {
    const schema = array(union(string(), number()));
    const result = schema.validate(['hello', 123, 'world', 456]);
    assert.strictEqual(result.errors, undefined);
  });

  it('validates complex user schema', () => {
    const schema = object({
      name: string().min(1).max(100),
      age: number().min(0).max(150),
      email: regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/),
      role: optional(literal('admin')),
      tags: array(string())
    });

    const validUser = {
      name: 'John Doe',
      age: 30,
      email: 'john@example.com',
      role: 'admin',
      tags: ['developer', 'admin']
    };

    const result = schema.validate(validUser);
    assert.strictEqual(result.errors, undefined);
    assert.deepStrictEqual(result.value, validUser);
  });

  it('reports multiple errors in complex schema', () => {
    const schema = object({
      name: string().min(1),
      age: number().min(0),
      profile: object({
        email: string(),
        bio: string()
      }),
      tags: array(string())
    });

    const result = schema.validate({
      name: '',
      age: -5,
      profile: { email: 123, bio: true },
      tags: ['ok', 456]
    });

    assert.ok(Array.isArray(result.errors));
    assert.ok(result.errors.includes('name'));
    assert.ok(result.errors.includes('age'));
    assert.ok(result.errors.includes('profile email'));
    assert.ok(result.errors.includes('profile bio'));
    assert.ok(result.errors.includes('tags 1'));
  });
});
