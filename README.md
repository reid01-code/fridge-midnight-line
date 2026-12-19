# fridge-midnight-line

A tiny deterministic program that validates and emits one sentence about a midnight fridge raid that escalates from a glass of water to snacks and a whole after-dark personality. It checks length, form, and topic words, writes the line to `entry.txt`, and verifies the file round-trips byte for byte.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
