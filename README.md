# Modular Markup Language

MML is a meaning-first markup language that remains readable as plain text. This package parses MML, validates its structure, and compiles valid documents to HTML.

**[Open the live parser](https://monapdx.github.io/Modular-Markup-Language/FILES/)** · **[Project documentation](https://github.com/monapdx/Modular-Markup-Language/blob/main/DOCS/README.md)** · **[Language specification](https://github.com/monapdx/Modular-Markup-Language/blob/main/DOCS/SPEC.md)**

## Install

```sh
npm install @monapdx/mml
```

## Quick start

Save this as `example.mjs` and run `node example.mjs`.

```js
import { processSource } from "@monapdx/mml";

const source = `argument
claim
Markdown introduces an unnecessary abstraction layer.
evidence
The final rendered output is already HTML.`;

const result = processSource(source);

if (result.valid) {
  console.log(result.html);
} else {
  console.error(result.parseErrors, result.validationErrors);
}
```

`processSource` also returns the syntax tree as `ast` and its JSON representation as `astJson`. Use the named exports `parse`, `validate`, and `compile` if you need to run the stages separately. The package uses ES modules.
