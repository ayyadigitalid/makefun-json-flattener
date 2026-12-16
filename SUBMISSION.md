# Submission

## Summary

Implemented a standard-library Node.js JSON-to-CSV converter with JavaScript and
TypeScript entry points. It parses each input once, flattens nested objects,
preserves arrays as compact JSON, sorts columns, and escapes CSV fields.

## Checklist

- [x] Supports `/input/*.in` to `/output/*.out` and stdin to stdout.
- [x] Preserves input row order and sorts unique column names.
- [x] Handles nulls, missing fields, arrays, and CSV quoting.
- [x] Returns empty output for an empty input array.
- [x] Uses only Node.js standard-library modules.
- [x] Includes tests for both entry points and a generated timing case.

## Verification

Run `node --experimental-strip-types test.mjs` with `/input` absent. The test
script checks the sample and edge cases for both entry points, then prints the
elapsed time for 100,000 generated rows.
