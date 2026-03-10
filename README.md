# module-dependency-graph

CLI tool to visualize a TypeScript/JavaScript project's import dependency tree as an ASCII diagram. Also detects circular dependencies.

## Usage

```bash
npx module-dependency-graph ./src/index.ts
npx module-dependency-graph ./src/index.ts --depth 3
npx module-dependency-graph ./src/index.ts --json
```

## Sample output

```
src/index.ts
├── src/app.ts
│   ├── src/routes/user.ts
│   │   ├── src/db/queries.ts
│   │   └── src/utils/validate.ts
│   └── src/middleware/auth.ts
│       └── src/utils/jwt.ts
└── src/config.ts

7 modules | max depth: 4 | 0 circular dependencies
```

## Options

| Flag | Description |
|------|-------------|
| `--depth <n>` | Max depth to traverse (default: 10) |
| `--json` | Output graph as JSON |

## Circular dependency detection

Circular imports are highlighted in red with a `(circular)` label.

## Local development

```bash
git clone https://github.com/khadatkarrohit/module-dependency-graph
cd module-dependency-graph
npm install
node --import tsx/esm src/index.ts ./src/index.ts
npm test
```
