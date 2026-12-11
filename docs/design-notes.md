# Memory – design implementation status

## References
- Figma: https://www.figma.com/design/teDxq4ywNg46iqiWHpHQYM/Memory?node-id=46-2&p=f
- Developer Akademie HTML conventions: https://docs.google.com/document/d/1qI49pHzrxVKayE1xHW8tp8sgM85GEjhFMZ3nfp674zQ/edit
- Developer Akademie TypeScript conventions: https://docs.google.com/document/d/1NpzBN6BmUQvWc1KRzN_Y3cC8gGe4Q1fdWMQ5U0Lt5nY/edit

## M1.0 – Preliminary home screen
The supplied overview shows a dark home screen, a Ready to play? heading,
a yellow Play button and decorative controller graphics.
Current color tokens, typography, spacing and self-authored controller SVGs
are provisional approximations, not exported Figma values/assets.
The English interface follows the visible reference.

The Play button opens the minimal Settings screen; Back restores Home.
Settings options, game logic, themes, and result screens are not implemented yet.
No claim of pixel-perfect design or full checklist acceptance is made.

## Coding conventions
Use semantic HTML, accessible buttons, meaningful names, a favicon,
two-space TypeScript indentation, explicit types and return types,
TSDoc on functions, kebab-case files, camelCase functions,
UPPER_CASE constants, PascalCase types, semicolons and
a maximum of 14 lines per function. Keep HTML out of TypeScript.
