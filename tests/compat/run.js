'use strict';

// Runs the test files on Node versions that vitest does not support
// (the package declares "engines": { "node": ">=14" }).
// It implements only what the tests use: test/it and expect(value) with
// toEqual, toThrow, .resolves and .rejects. Anything else fails loudly,
// so a new matcher cannot pass here by accident.
// Equality follows vitest's toEqual: undefined properties are ignored,
// prototypes are not compared, Dates and RegExps compare by value.

const fs = require('fs');
const path = require('path');

const tag = (value) => Object.prototype.toString.call(value);

const equals = (a, b) => {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
  if (tag(a) !== tag(b)) return false;
  if (a instanceof Date) return Object.is(a.getTime(), b.getTime());
  if (a instanceof RegExp) return String(a) === String(b);
  if (a instanceof Error) return a.message === b.message && a.name === b.name;
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) if (!equals(a[i], b[i])) return false;
    return true;
  }
  const keys = (o) => Object.keys(o).filter((k) => o[k] !== undefined);
  const ka = keys(a);
  const kb = keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && equals(a[k], b[k]));
};

const show = (value) => {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

const matchError = (error, expected) => {
  if (expected === undefined) return true;
  const message = error && error.message !== undefined ? String(error.message) : String(error);
  if (typeof expected === 'string') return message.includes(expected);
  if (expected instanceof RegExp) return expected.test(message);
  if (typeof expected === 'function') return error instanceof expected;
  if (expected instanceof Error) return message === expected.message;
  throw new Error(`compat runner: unsupported toThrow argument ${show(expected)}`);
};

const matchers = (actual) => ({
  toEqual(expected) {
    if (!equals(actual, expected)) throw new Error(`expected ${show(actual)} to equal ${show(expected)}`);
  },
  toThrow(expected) {
    if (typeof actual !== 'function') throw new Error('toThrow needs a function');
    try {
      actual();
    } catch (error) {
      if (!matchError(error, expected))
        throw new Error(`threw "${error && error.message}", expected ${show(String(expected))}`, { cause: error });
      return;
    }
    throw new Error('expected the function to throw');
  },
});

const unsupported = (name) => () => {
  throw new Error(`compat runner: unsupported matcher ${name}`);
};

const strict = (target) =>
  new Proxy(target, {
    get: (obj, key) => (key in obj || typeof key === 'symbol' ? obj[key] : unsupported(String(key))),
  });

const expectValue = (actual) => {
  const sync = matchers(actual);

  return strict({
    ...sync,
    resolves: strict({
      toEqual: async (expected) => matchers(await actual).toEqual(expected),
    }),
    rejects: strict({
      toThrow: async (expected) => {
        let error;
        try {
          await actual;
        } catch (caught) {
          error = caught;
        }
        if (error === undefined) throw new Error('expected the promise to reject');
        if (!matchError(error, expected))
          throw new Error(`rejected with "${error && error.message}", expected ${show(String(expected))}`);
      },
    }),
  });
};

// The runner checks itself first: each of these must fail.
const mustFail = [
  () => expectValue({ a: 1 }).toEqual({ a: 2 }),
  () => expectValue([1, 2]).toEqual([1]),
  () => expectValue({ a: 1 }).toEqual({ a: 1, b: 2 }),
  () => expectValue(new Date(1)).toEqual(new Date(2)),
  () => expectValue('1').toEqual(1),
  () => expectValue(() => {}).toThrow(),
  () =>
    expect(() => {
      throw new Error('a');
    }).toThrow('b'),
  () => expectValue(1).toBe(1),
];
mustFail.forEach((check, index) => {
  let failed = false;
  try {
    check();
  } catch {
    failed = true;
  }
  if (!failed) {
    console.error(`compat runner self-check ${index} did not fail`);
    process.exit(1);
  }
});
expectValue({ a: 1, b: undefined }).toEqual({ a: 1 });

const tests = [];
let currentFile;
global.test = (name, fn) => tests.push({ file: currentFile, fn, name });
global.it = global.test;
global.expect = expectValue;

const root = path.join(__dirname, '..');
const walk = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return entry.name === 'compat' ? [] : walk(full);
      return entry.name.endsWith('.test.js') ? [full] : [];
    })
    .sort();

const run = async () => {
  const files = walk(root);
  files.forEach((file) => {
    currentFile = path.relative(path.join(root, '..'), file);
    require(file);
  });

  let failed = 0;
  for (const { file, fn, name } of tests) {
    try {
      await fn();
    } catch (error) {
      failed += 1;
      console.error(`FAIL ${file} > ${name}\n  ${error && error.message}`);
    }
  }

  console.log(
    `Node ${process.version}: ${files.length} files, ${tests.length - failed} of ${tests.length} tests passed`,
  );
  if (failed > 0 || tests.length === 0) process.exit(1);
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
