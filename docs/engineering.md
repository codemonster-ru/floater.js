# Floater.js project checks

Use the [contribution checks](../CONTRIBUTING.md#verify-a-change) for the candidate. Keep browser positioning behavior, the public TypeScript API, and the published package entry points compatible. Exercise the affected cases and record the versions and scenarios that ran.

- For changes to geometry or positioning, check anchors at viewport and clipping boundaries, nested scroll containers, fixed and absolute strategies, and LTR and RTL where relevant. Use a real browser for affected overlay behavior and distinguish those observations from unit tests. Include a CodeMonster UI overlay smoke check for changes that affect its consumer contract.
- For middleware and auto-update changes, verify the affected order, reset behavior, offsets and overflow handling, and subscription cleanup. Use the existing [middleware contract](api/middleware.md) and [auto-update guidance](api/auto-update.md).
- For package changes, check the ESM and CJS entry points and TypeScript declarations in a clean consumer. Use the existing dist checks and confirm the applicable Node versions. The existing CI runs lint, tests, build, and the dist checks. Package publication and GitHub Release are tied to version tags and require release authority.
