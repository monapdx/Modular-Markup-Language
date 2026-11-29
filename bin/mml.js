#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { processSource } from "../export/src/index.js";

const args = process.argv.slice(2);
const usage = "Usage: mml <file.mml>";

if (args.length === 1 && ["-h", "--help"].includes(args[0])) {
  console.log(usage);
} else if (args.length !== 1) {
  console.error(usage);
  process.exitCode = 1;
} else {
  const [filename] = args;
  try {
    const source = readFileSync(filename, "utf8").replace(/^\uFEFF/, "");
    const result = processSource(source);

    if (result.valid) {
      console.log(result.html);
    } else {
      const errors = result.parseErrors.length ? result.parseErrors : result.validationErrors;
      for (const { line, message } of errors) {
        const location = line == null ? filename : `${filename}:${line}`;
        console.error(`${location}: ${message}`);
      }
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(`mml: ${error.message}`);
    process.exitCode = 1;
  }
}
