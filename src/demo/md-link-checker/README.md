# md-link-checker

Finds all `http`/`https` hyperlinks in markdown files under a directory and reports which ones are broken.

## Usage

```bash
node src/cli.js <directory>
```

Exits `0` if all links are reachable, `1` if any are broken.

## Example output

```
  docs/guide.md:line 12  https://gone.example.com  [404]
  docs/api.md:line 3     https://unreachable.net   [connection error]

3 links checked, 2 broken
```

## Running tests

```bash
node --test src/*.test.js
```

17 tests, no npm dependencies — Node built-ins only.

## Known limitations

- **Redirects (3xx)** are reported as broken. HEAD requests do not follow redirects.
- **Links inside fenced code blocks** are extracted and checked alongside regular links.
- **Concurrency** is unbounded — all links are checked in parallel via `Promise.all`.
