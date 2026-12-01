# Contributing to Vellum

Vellum is an open-source project. Contributions are reviewed for correctness, scope, and consistency with the existing compiler and runtime contracts.

## Fork and Pull Request Flow

1. Fork the repository and create a focused branch from `main`.
2. Make the smallest change that solves the problem.
3. Run the relevant test suites locally.
4. Open a pull request with a clear title, a short summary, and the commands you ran.
5. Link the issue you are fixing, if one exists.
6. Update documentation when behavior, APIs, or CLI output changes.

Keep commits atomic. Separate compiler changes, CLI changes, runtime changes, and documentation changes into dedicated pull requests whenever practical.

## Development Setup

```bash
npm install
npm run build
npm test
```

The Java runtime lives in `packages/runtime-java` and uses a system Gradle installation. There is no Gradle wrapper in this repository.

```bash
cd packages/runtime-java
gradle test --rerun-tasks --no-daemon
gradle build --no-daemon
```

The runnable Fabric example lives in `examples/fabric-demo` and uses the same system Gradle setup:

```bash
cd examples/fabric-demo
gradle build --no-daemon
```

## TypeScript Standards

- Strict TypeScript with project references and ESM output.
- Use explicit `.js` extensions in relative imports.
- Keep lexer, parser, AST, layout, compiler, and CLI concerns in separate modules.
- Prefer small, exported classes and pure functions over large files.
- Match the existing immutable data style: `readonly` fields and `Readonly` collections.
- Do not add comments unless the reason for a non-obvious decision cannot be expressed in code.
- Do not add dead code, debug logging, or unused exports.

## Java Standards

- Target Java 21 with Mojang mappings and Fabric Loom.
- Keep IR models, loaders, state handling, layout, and rendering in separate packages.
- Prefer small final classes and immutable records.
- Keep public API surface in `dev.vellum.runtime` intentional and documented in `docs/04-java-fabric-integration.md`.
- Do not add comments unless the reason for a non-obvious decision cannot be expressed in code.
- Do not add dead code, debug logging, or unused methods.

## Tests

TypeScript tests run from the repository root:

```bash
npm test
```

Java tests run from the runtime directory:

```bash
cd packages/runtime-java
gradle test --rerun-tasks --no-daemon
```

Use `--rerun-tasks` when you need a real execution instead of an `UP-TO-DATE` result. `gradle test` may be up to date after a previous successful run.

Both suites must pass before a pull request is merged. Add a regression test for every bug fix and a unit test for every new parser, compiler, or runtime behavior.

## Reporting Bugs

Open an issue with:

- Expected behavior and actual behavior.
- Minimal `.vlm` source that reproduces the problem.
- The relevant `vellum.config.json`.
- Exact command you ran.
- Node.js, JDK, Gradle, Minecraft, and Fabric versions.
- Generated output or stack trace, trimmed to the relevant part.
- Whether the issue occurs on Bedrock, Java, or during compilation.

For runtime-only issues, include the IR file and the resource path used with `VellumApi` or `IrLoader`.

## Documentation

User-facing documentation is in [`docs/`](./docs/01-getting-started.md). When you change behavior, update the relevant module and keep the Previous / Next navigation chain intact.
