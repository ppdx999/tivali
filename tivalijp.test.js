import { describe, it } from 'node:test';
import assert from 'node:assert';
import { email, zipCode, phoneNumber, katakana } from './tivalijp.js';
import { object, string } from './tivali.js';

describe('email validator', () => {
  it('validates standard email addresses', () => {
    const schema = email();
    assert.strictEqual(schema.validate('test@example.com').errors, undefined);
    assert.strictEqual(schema.validate('user.name@example.co.jp').errors, undefined);
    assert.strictEqual(schema.validate('user+tag@domain.com').errors, undefined);
  });

  it('rejects invalid email addresses', () => {
    const schema = email();
    assert.deepStrictEqual(schema.validate('invalid').errors, []);
    assert.deepStrictEqual(schema.validate('no@domain').errors, []);
    assert.deepStrictEqual(schema.validate('@example.com').errors, []);
    assert.deepStrictEqual(schema.validate('user@').errors, []);
    assert.deepStrictEqual(schema.validate('user @example.com').errors, []);
  });

  it('rejects non-string values', () => {
    const schema = email();
    assert.deepStrictEqual(schema.validate(123).errors, []);
    assert.deepStrictEqual(schema.validate(null).errors, []);
  });
});

describe('zipCode validator', () => {
  it('validates zip codes with hyphen', () => {
    const schema = zipCode();
    assert.strictEqual(schema.validate('123-4567').errors, undefined);
    assert.strictEqual(schema.validate('100-0001').errors, undefined);
    assert.strictEqual(schema.validate('999-9999').errors, undefined);
  });

  it('validates zip codes without hyphen', () => {
    const schema = zipCode();
    assert.strictEqual(schema.validate('1234567').errors, undefined);
    assert.strictEqual(schema.validate('1000001').errors, undefined);
  });

  it('rejects invalid zip codes', () => {
    const schema = zipCode();
    assert.deepStrictEqual(schema.validate('12-3456').errors, []);  // Wrong format
    assert.deepStrictEqual(schema.validate('1234-567').errors, []);  // Wrong format
    assert.deepStrictEqual(schema.validate('123456').errors, []);   // Too short
    assert.deepStrictEqual(schema.validate('12345678').errors, []);  // Too long
    assert.deepStrictEqual(schema.validate('abc-defg').errors, []);  // Non-numeric
    assert.deepStrictEqual(schema.validate('123-456a').errors, []);  // Contains letter
  });

  it('rejects non-string values', () => {
    const schema = zipCode();
    assert.deepStrictEqual(schema.validate(1234567).errors, []);
  });
});

describe('phoneNumber validator', () => {
  it('validates mobile phone numbers', () => {
    const schema = phoneNumber();
    assert.strictEqual(schema.validate('090-1234-5678').errors, undefined);
    assert.strictEqual(schema.validate('080-1234-5678').errors, undefined);
    assert.strictEqual(schema.validate('070-1234-5678').errors, undefined);
  });

  it('validates landline phone numbers', () => {
    const schema = phoneNumber();
    assert.strictEqual(schema.validate('03-1234-5678').errors, undefined);
    assert.strictEqual(schema.validate('06-1234-5678').errors, undefined);
    assert.strictEqual(schema.validate('075-123-4567').errors, undefined);
  });

  it('validates toll-free numbers', () => {
    const schema = phoneNumber();
    assert.strictEqual(schema.validate('0120-123-456').errors, undefined);
    assert.strictEqual(schema.validate('0800-123-4567').errors, undefined);
  });

  it('validates phone numbers without hyphens', () => {
    const schema = phoneNumber();
    assert.strictEqual(schema.validate('09012345678').errors, undefined);
    assert.strictEqual(schema.validate('0312345678').errors, undefined);
    assert.strictEqual(schema.validate('0120123456').errors, undefined);
  });

  it('rejects invalid phone numbers', () => {
    const schema = phoneNumber();
    assert.deepStrictEqual(schema.validate('123-4567-8901').errors, []);  // Doesn't start with 0
    assert.deepStrictEqual(schema.validate('090-12-34567').errors, []);   // Wrong grouping
    assert.deepStrictEqual(schema.validate('090-1234-56789').errors, []); // Too long (12 digits)
    assert.deepStrictEqual(schema.validate('abc-defg-hijk').errors, []);  // Non-numeric
    assert.deepStrictEqual(schema.validate('012345').errors, []);         // Too short (6 digits)
    assert.deepStrictEqual(schema.validate('012345678901').errors, []);   // Too long (12 digits)
  });

  it('rejects non-string values', () => {
    const schema = phoneNumber();
    assert.deepStrictEqual(schema.validate(9012345678).errors, []);
  });
});

describe('katakana validator', () => {
  it('validates full-width katakana', () => {
    const schema = katakana();
    assert.strictEqual(schema.validate('タナカ').errors, undefined);
    assert.strictEqual(schema.validate('ヤマダタロウ').errors, undefined);
    assert.strictEqual(schema.validate('トウキョウ').errors, undefined);
  });

  it('validates small katakana characters', () => {
    const schema = katakana();
    assert.strictEqual(schema.validate('ァィゥェォ').errors, undefined);
    assert.strictEqual(schema.validate('ャュョ').errors, undefined);
    assert.strictEqual(schema.validate('ッ').errors, undefined);
  });

  it('validates katakana with prolonged sound mark', () => {
    const schema = katakana();
    assert.strictEqual(schema.validate('コーヒー').errors, undefined);
    assert.strictEqual(schema.validate('ケーキ').errors, undefined);
    assert.strictEqual(schema.validate('カー').errors, undefined);
  });

  it('validates katakana with middle dot', () => {
    const schema = katakana();
    assert.strictEqual(schema.validate('ジョン・スミス').errors, undefined);
    assert.strictEqual(schema.validate('マイケル・ジョーダン').errors, undefined);
  });

  it('validates katakana with vu sound', () => {
    const schema = katakana();
    assert.strictEqual(schema.validate('ヴァイオリン').errors, undefined);
    assert.strictEqual(schema.validate('ヴィクトリア').errors, undefined);
  });

  it('rejects hiragana', () => {
    const schema = katakana();
    assert.deepStrictEqual(schema.validate('たなか').errors, []);
    assert.deepStrictEqual(schema.validate('やまだたろう').errors, []);
  });

  it('rejects kanji', () => {
    const schema = katakana();
    assert.deepStrictEqual(schema.validate('田中').errors, []);
    assert.deepStrictEqual(schema.validate('山田太郎').errors, []);
  });

  it('rejects half-width katakana', () => {
    const schema = katakana();
    assert.deepStrictEqual(schema.validate('ﾀﾅｶ').errors, []);
    assert.deepStrictEqual(schema.validate('ﾔﾏﾀﾞﾀﾛｳ').errors, []);
  });

  it('rejects mixed scripts', () => {
    const schema = katakana();
    assert.deepStrictEqual(schema.validate('タナカtaro').errors, []);
    assert.deepStrictEqual(schema.validate('やまだタロウ').errors, []);
    assert.deepStrictEqual(schema.validate('田中タロウ').errors, []);
  });

  it('rejects empty string', () => {
    const schema = katakana();
    assert.deepStrictEqual(schema.validate('').errors, []);
  });

  it('rejects non-string values', () => {
    const schema = katakana();
    assert.deepStrictEqual(schema.validate(123).errors, []);
    assert.deepStrictEqual(schema.validate(null).errors, []);
  });
});

describe('combined validation examples', () => {
  it('validates a complete Japanese user profile', () => {
    const userSchema = object({
      name: katakana(),
      email: email(),
      zipCode: zipCode(),
      phone: phoneNumber()
    });

    const validUser = {
      name: 'ヤマダタロウ',
      email: 'yamada@example.com',
      zipCode: '100-0001',
      phone: '090-1234-5678'
    };

    const result = userSchema.validate(validUser);
    assert.strictEqual(result.errors, undefined);
    assert.deepStrictEqual(result.value, validUser);
  });

  it('reports multiple validation errors', () => {
    const userSchema = object({
      name: katakana(),
      email: email(),
      zipCode: zipCode(),
      phone: phoneNumber()
    });

    const invalidUser = {
      name: 'yamada',           // Not katakana
      email: 'invalid',          // Invalid email
      zipCode: '12345',          // Invalid zip
      phone: '123-456'           // Invalid phone
    };

    const result = userSchema.validate(invalidUser);
    assert.ok(Array.isArray(result.errors));
    assert.ok(result.errors.includes('name'));
    assert.ok(result.errors.includes('email'));
    assert.ok(result.errors.includes('zipCode'));
    assert.ok(result.errors.includes('phone'));
  });
});
