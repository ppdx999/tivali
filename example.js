import { string, number, object, array, regex, optional, literal } from './tivali.js';

// Basic validation
console.log('=== Basic Validation ===');
const nameSchema = string().min(1).max(100);
console.log('Valid name:', nameSchema.validate('John'));
console.log('Invalid name:', nameSchema.validate(''));

// Object validation
console.log('\n=== Object Validation ===');
const userSchema = object({
  name: string().min(1),
  age: number().min(0),
  email: regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/),
  role: optional(literal('admin'))
});

const validUser = {
  name: 'John',
  age: 30,
  email: 'john@example.com'
};
console.log('Valid user:', userSchema.validate(validUser));

const invalidUser = {
  name: '',
  age: -1,
  email: 'invalid'
};
console.log('Invalid user:', userSchema.validate(invalidUser));

// Array validation
console.log('\n=== Array Validation ===');
const numbersSchema = array(number());
console.log('Valid array:', numbersSchema.validate([1, 2, 3]));
console.log('Invalid array:', numbersSchema.validate([1, 'two', 3]));

// Nested validation
console.log('\n=== Nested Validation ===');
const teamSchema = object({
  name: string(),
  members: array(object({
    name: string(),
    age: number()
  }))
});

const validTeam = {
  name: 'Engineering',
  members: [
    { name: 'Alice', age: 30 },
    { name: 'Bob', age: 25 }
  ]
};
console.log('Valid team:', teamSchema.validate(validTeam));

const invalidTeam = {
  name: 'Engineering',
  members: [
    { name: 'Alice', age: 30 },
    { name: 'Bob', age: 'twenty-five' }
  ]
};
console.log('Invalid team:', teamSchema.validate(invalidTeam));
