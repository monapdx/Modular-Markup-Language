---
title: TAGS
category: documentation
---


## 1. argument
Remote work improves productivity.

## 2. calendar

### 3. month
### 4. year

## 5. canvas

## 6. claim
Remote workers spend less time commuting.
### 7. evidence
Employees avoid daily commuting.

## 8. comparison
Remote work is more flexible than office work.

### 9. after
### 10. before

## 11. group

### trait

## 12. condition

## 13. document

### 13. quote
### 14. footnote
### 15. link
### 16. list

    17. item

### 18. section
### 19. text

### 20. entity

    21. unique
    22. shared

## 23. event
Product launched in 2025.

### 24. date

## 25. form

    form action="GET"
    form action="POST"

### 26. button

    button type="add"
    button type="copy"
    button type="delete"
    button type="download"
    button type="remove"
    button type="reset"
    button type="submit"

### 27. dropdown

    28. option
    29. select

### 30. fieldset

    legend

### 31. input

    input type="checkbox"
    input type="date"
    input type="radio"
    input type="range"
    input type="text"
    input type="time"
    input type="upload"

### 32. textarea

## 33. media
https://example.com/image.png

### 34. audio
### 35. image
### 36. video

## 37. scenario

## 38. script

## 39. style

## 40. table

### 41. cell
### 42. column
### 43. row

## 44. timeline
2024: Company adopts remote-first policy.

### 45. end-year
### 46. start-year

## 47. glossary

### 48. word
markup
### 49. definition
A system of tags that structure meaning.
### 50. synonym
tagging
### 51. antonym
plaintext
### 52. origin
From Middle English marken, "to note or record."
### 53. usage
Authors use markup to describe documents without prescribing presentation.


## Crossword grid

### crossword-grid
A rectangular crossword; its value is `columns x rows`.

### across / down
Directional groups containing `word`, `first-letters`, and `word-lengths`.

### word
Comma-separated crossword answers when nested under `across` or `down` (also used for glossary entries).

### first-letters
Comma-separated starting `(row,column)` grid squares.

### word-lengths
Comma-separated answer lengths.

### across-clues / down-clues
Clues in the same order as the corresponding directional words.

See the [crossword schema](/DOCS/SPEC.md#16-crossword-grid-schema) for an example and validation rules.

## Ebook

### ebook
Book root with a required `content` section. `output` selects HTML or plain-text compilation; `mode` controls optional style and script inclusion.

### metadata
Bibliographic fields: `title`, `subtitle`, `author`, `language`, `description`, `date`, `publisher`, `rights`.

### cover
Optional `image` and `caption`.

### toc
Table of contents generated from headings in `content`.

### content
The required body of an ebook.

### heading / paragraph
Headings (with optional `level` and `id`) and body paragraphs within ebook content or sections.

### title / subtitle / author / language / description / publisher / rights
Fields within ebook metadata; `date` also works there.

### javascript
Interactive ebook script; `script` also works.

See the [ebook schema](/DOCS/SPEC.md#16-ebook-schema) for an example and output behavior.

## Survey

### survey
A set of questions; optional `title` and form `action` attributes.

### question
An answerable survey question with a `type` attribute and optional `id` and `required` attributes.

### prompt
The wording of a survey question.

### option
A possible answer for a single-choice or multiple-choice question; also used by dropdowns.

See the [survey schema](/DOCS/SPEC.md#18-survey-schema) for types, validation, and a complete example.

## CURRENT TOTAL: 80 OFFICIAL TAGS

---
## CONTRIBUTE

Have an issue? **[GET IN TOUCH](https://github.com/monapdx/Modular-Markup-Language/issues/new/choose?utm_source=chatgpt.com)**.

Have an idea for a tag we should add? **[SUBMIT A TAG](https://github.com/monapdx/Modular-Markup-Language/issues/new?template=propose-tag.yml)** here.

Do you have a more advanced tag idea? **[SUBMIT A SCHEMA](https://github.com/monapdx/Modular-Markup-Language/issues/new?template=submit-schema.yml&utm_source=chatgpt.com)** instead!

---
## SUPPORT

Please consider **[STARRING](#)** the **[GITHUB REPO](https://github.com/monapdx/Modular-Markup-Language)**!

Check out the **[README](/DOCS/README.md)** if you're not sure where to start.

You can read the full **[SPEC](/DOCS/SPEC.md)** here. 

Try the **[PARSER](https://monapdx.github.io/Modular-Markup-Language/FILES/)**!

---
## TAGS

Check out a list of **[PROPOSED TAGS](/DOCS/PROPOSED.md)**.

Looking for the **[SHORTHAND](/DOCS/SHORTHAND.md)** version?

Curious about how the tags can be used together? Find out here ---> **[DEPENDENCIES](/DOCS/DEPENDENCIES.md)**.

Did you know that you can use the tag **[CHAPTER](#)** instead of **[SECTION](#)**, if you want? **[SYNONYMS](/DOCS/SYNONYMS.md)** make it fine to replace one with the other!



#tags #semantic #markup #official #current #data-structure #lists 
