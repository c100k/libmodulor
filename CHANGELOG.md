# CHANGELOG

## v0.40.0 (unreleased)

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.39.0...master

## v0.39.0 (2026-12-13)

### 🔒 Security

- Apply a second security audit across the server targets (Express, Next.js, node-core), MCP, file uploads and the bundler plugins. Upgrading is recommended

### ⚠️ Breaking changes

- **Target server**: Express and Next.js reject `multipart/form-data` requests without a `Content-Length` header. Next.js also rejects JSON bodies without one
- **UC**: `SimpleAggregateOwnershipChecker` throws when `scope` is an empty array (it used to check nothing)

### 🐛 Fixes

- **Target server**: Handle errors thrown by streamed use cases (Express, Hono)
- **Target server**: Stop corrupting binary files uploaded via form-data (node-core)
- **Target server**: Return a proper response instead of a `500` when the `Host` header is malformed (node-core)
- **Target server**: Let `/.well-known/acme-challenge/*` through over plain HTTP on all targets, not only Express
- **Target server**: Only strip the `Basic`, `Bearer` and `JWT` prefixes at the start of the `Authorization` header
- **Target MCP**: Show the confirmation title and message along with the hint (they were overwritten)

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.38.0...master

## v0.38.0 (2026-12-12)

### 🔒 Security

- Apply a security audit across **Std** (JWT, crypto) and the server targets (auth, CORS, static files, gRPC). Upgrading is recommended
- **Target server**: Introduce the `server_req_body_max_bytes` setting (default `10 MB`) to limit the request body size
- **Utils**: Introduce `safeEqual()` for constant-time string comparison

### ⚠️ Breaking changes

- **DT**: `TURL` now accepts `localhost` URLs directly in its format, so `TString.removeFormatConstraint()` was removed
- **Std**: `NodeCryptoManager` and `WebCryptoManager` no longer take a `RandManager` in their constructor
- **Target server**: `AuthenticationChecker`, `BasicAuthenticationChecker`, `PublicApiKeyChecker` and `SyncEdgeWorkerInitializer` now inject `EnvironmentManager` (and `Settings` for the latter). This only matters if you instantiate them manually

### 🐛 Fixes

- **Target server**: Ignore malformed cookies instead of failing the request
- **Target server**: Prevent the CSP directives builder from mutating the default directives

### 📦 Dependencies

- Bump minor and patch dependencies (including `hono`, `jose`, `helmet`, `react-native` and `vite`)

### 📖 Docs

- Add a getting started guide to the README

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.37.0...master

## v0.37.0 (2026-12-04)

### 🚀 Features

- **DT**: Introduce dynamic options via `setOptions([], { fromUC: { ucd, map } })` : the options of a field are loaded by executing another use case (with a `useOptions` hook in the React targets)
- **DT**: Introduce `isLimitedToOptions()`, so form fields restricted to options (e.g. selects) don't display the help related to constraints
- **Helper**: Add new commands : `AddLanguage`, `DeleteUC`, `InspectUC`, `ListApps`, `ListProducts`, `ListUCs`, `RegisterApp`, `RegisterUC`, `RenameUC` and `SetI18n`
- **Testing**: Enhance app checks : the manifest name must match the app folder name, each use case name must match its key in `ucReg`, and i18n keys must reference use cases declared in the manifest
- **Testing**: Expose `optsAllSet` and the `OutputItemFieldIOField` type
- **I18n**: Accept any language code in `I18nLanguageCode` (not only `de`, `en`, `es` and `fr`)
- **Target CLI**: Show a command example in `--help`
- **Target RN**: Improve the display of options in use case input forms

### ⚠️ Breaking changes

- **Testing**: Remove the `depsMapping` input of `GenerateAppsTests` (and the `depsMapping` option of the test suite emitter). Configure module resolution in your Vitest config instead if needed

### 🐛 Fixes

- **Target CLI**: Exit with code `1` when a command fails
- **Target CLI**: Emit OSC 7501 sequences only when stdout is a TTY
- **Target server**: Serve public assets with the proper content type (`.css`, `.ico`, `.json`, `.svg`, `.woff`, `.woff2`, ...)
- **Target server**: Log the request body as JSON only once
- **Std**: `SimpleMapI18nManager.tOrNull()` now replaces placeholders
- **Helper**: Add missing DI bindings

### 📦 Dependencies

- Bump minor and patch dependencies

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.36.0...master

## v0.36.0 (2026-10-27)

### 🚀 Features

- **Target CLI**: Report use case execution state to the terminal via [OSC 7501](https://www.superlogical.com/rex/docs/build/program-status) (`working`, `blocked` on confirmation or input prompts, `done`, `error`), so compatible terminals can show progress and notifications
- **Std**: Add `retry` settings to `JobManager` (max attempts, fixed or exponential backoff with jitter)
- **Std**: Add `concurrency` settings to `JobManager` (quantity, in process or in a dedicated thread)
- **Std**: Introduce `ProcessOutputEmitter` (with a Node implementation bound in `bindNodeCore`)

### ⚠️ Breaking changes

- **Std**: `CryptoManager.hash()`, `hmacToBase64()` and `hmacToHex()` now accept `string | Uint8Array` as `base`. Custom implementations must handle both types

### 🐛 Fixes

- **Target server**: `listen()` now resolves only once the server is actually bound, so tests can't hit it before it accepts connections
- **Target server**: Fix the request debug log when the body contains `%s`

### 📦 Dependencies

- Bump React Native to `0.88` and React to `19.3`
- Bump minor and patch dependencies

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.35.0...master

## v0.35.0 (2026-09-27)

### 🚀 Features

- **Target CLI**: Support handling files in `uc` input

### 🐛 Fixes

- **UC**: Skip processing files associated with transient input fields

### 📦 Dependencies

- Bump Node.js to `26`

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.34.0...master

## v0.34.0 (2026-08-25)

### 🚀 Added external specification responses

- Added `externalSpecResponse` to use cases whose HTTP response must conform to an external specification.
- Added an OAuth2 example demonstrating the new response format.
- JSON Schema generation now reflects the external response specification.

### ⚠️ Breaking changes

- Removed `def.ext.http.transform`. HTTP and gRPC servers now return the use case output directly.
- Added `Logger.table()` for structured table output.
- Added `FSManager.catBytes()` and changed binary file writes from `ArrayBuffer` to `Uint8Array`.

### 🔧 Other improvements

- Added missing `err_unreachable` translations.
- Simplified TypeScript imports in the AST parser.
- Updated minor and patch dependencies.

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.33.0...master

## v0.33.0 (2026-08-06)

### 🚀 Added gRPC server support

- Introduced a new `node-grpc-server` target to expose use cases through gRPC.
- Generalized transport abstractions to support multiple transports :
    - Replaced HTTP-specific contracts with `UCTransportContract`
    - Decoupled use cases from HTTP-only execution

### 🧪 Improved testing experience

- Simplified use case flow testing
- Added snapshot-based assertions for more robust tests
- Improved tester abstractions and side-effect handling

### 🧩 Architecture improvements

- Extracted reusable `AnyUCDef` abstractions
- Refactored internal server and transport management for better extensibility

### 🔧 Other improvements

- Improved `EmailManager` and file handling APIs
- Simplified JWT expiration configuration (seconds-based values)

### ⚠️ Breaking changes

- HTTP-specific transport APIs may require migration to the new transport abstractions
- JWT expiration values now use seconds
- Some testing APIs have changed

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.32.0...master

## v0.32.0 (2026-07-18)

### 🧪 Better testing experience

#### ✨ New Node Core HTTP server for app testing

Tests now run using a native Node.js HTTP server instead of relying on the Express-based implementation.
This means you can now test applications without installing Express or Express-related dependencies, making the test setup lighter, faster, and easier to adopt.

#### 🧩 Cleaner test helpers

Test utilities have been improved with a simpler API for defining input fillers, making test scenarios easier to write and maintain.
Typically, the quantity of code required to write an input filler had been divided by 2 with better TypeScript inference.

#### 📊 Simplified coverage configuration

Removed the skipCoverage option from TestApp, reducing configuration complexity and encouraging a more consistent testing workflow.
Now the coverage config fully depends on `vitest.config.ts`. No more inconsistences.

#### 🔍 Instrumentation fixes

Improved instrumentation patching so both synchronous and asynchronous functions are handled correctly, ensuring more accurate tracing and monitoring.

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.31.0...master

## v0.31.0 (2026-07-08)

### 🔭 OpenTelemetry support

libmodulor now includes first-class OpenTelemetry instrumentation, making it easier to trace application behavior and integrate with existing observability platforms.

### 🔐 Authentication improvements

- Added JWT support from `Authorization` headers for target servers.
- Improved MCP target security with API public key validation.

### 🛠 Developer experience

- Added Base64 and Base64URL hash encodings.
- Added helpers for human-readable `snake_case` formatting.
- Improved network error handling and translation robustness.

### 📱 Platform updates

- Updated React Native to 0.86 and Expo to 57.0.
- Refreshed dependencies and documentation.

This release improves observability, security, and overall developer experience.

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.30.0...master

## v0.30.0 (2026-05-25)

### ✨ Features

- Added cardinality support for use case output fields.
- Introduced target capability definitions to expose target features programmatically (see it in action here https://libmodulor.c100k.eu/docs/references/targets).
- Added a fully local MCP stdio server implementation.
- Added streamable HTTP support for MCP targets on Express and Hono.
- Added an option to dangerously skip public API key and auth checks for MCP targets.

### 🛠 OpenAPI & JSON Schema

- Fixed OpenAPI target handling for:
    - `null` schemas
    - nullable schemas
    - empty `204` responses
    - missing `additionalProperties`
    - missing required fields
- Fixed JSON schema output generation to build schemas directly from definitions.

### ♻️ Refactors

- Renamed the MCP target to `node-mcp-server-stdio` (**breaking change**).
- Exposed `rawErr` in `ServerRequestHandler`.
- Harmonized import extensions across examples.

### 📦 Dependencies

- Bumped various minor and patch dependencies.
- Upgraded:
    - Vite → 8.x
    - Vitest → 4.x

### 📚 Documentation & Examples

- Updated changelog and command documentation.
- Adjusted Swagger example configuration to work correctly with CORS.

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.29.0...master

## v0.29.0 (2026-05-10)

Report an error when the `onClose` handler of SSE has been missed only when it has streamed once.

Introduce the automatic generation of [OpenAPI](https://www.openapis.org) specs for server targets.
It is disabled by default.
To opt-in, simply open the server's `settings.ts` and set `server_expose_openapi_spec: true`.
When the server starts, the spec is generated on the fly and made available at `/api/openapi.json`.
This path is customizable by setting `server_expose_openapi_spec_at`.
See it in action in the [Playground](https://libmodulor.c100k.eu/docs/examples/Playground).

Introduce [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) settings for server targets.
It is disabled by default.
Settings available : `server_cors_credentials`, `server_cors_headers`, `server_cors_methods`, `server_cors_origins`.

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.28.0...master

## v0.28.0 (2026-05-01)

Replace `Provider` by `Factory` in Dependency Injection (`inversify`). If you're using `bindProvider`, simply replace it by `bindFactory`.

Allow '...' at the end of a uc label. Although a label ending with '.' is odd, one ending with '...' is not (e.g. "Connect...").

Introduce `UCDataStoreMode` setting. It allows to to set it to `READ_WRITE` (default), `READ`, `WRITE` or `NONE`.
For instance, it's very useful to set it to `READ` when planning a migration with different DB engines.
In addition to that, `NONE` is convenient to prevent all reads and writes when there is an issue.
In these cases, the users receive a clear and proper error.

Fix an issue where the form would reset even when not success on the react target.

Bumped `typescript` to 6.0.x.

**BREAKING** : Handle errors i18n client side.
From now on, the server returns error codes (e.g. `err_forbidden` instead of `Forbidden`) and all translations must happen client side.
We recommend replacing all the instances of translated errors in all server code like so `throw new IllegalArgumentError(this.i18nManager.t('err_some_error'))` by `throw new IllegalArgumentError('err_some_error')`.
It's now up to the client to translate according to the current locale.

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.27.0...master

## v0.27.0 (2026-02-09)

**Highlights**

Use triple slash `///` as doc comment in use cases to be more aligned with the standards. Using this comment makes it appear in the sequence diagrams automatically generated for each use case.

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.26.0...master

## v0.26.0 (2026-01-01)

**Highlights**

Added new CLI helper commands to create each element of the `libmodulor` 4-layer architecture faster : `CreateApp`, `CreateUC`, `CreateProduct`, `CreateTarget`.
Check them out with `npx libmodulor --help` (or `pnpm libmodulor --help` within a project with `libmodulor` installed).

Simplified settings management : moved to more and better defaults so you don't have to provide any settings when creating new product targets (see [Create a target](https://libmodulor.c100k.eu/docs/guides/create-target)).

Simplified testing : replaced `SimpleAppTesterConfigurator` by `NodeAppTesterConfigurator` including the necessary bindings to have tests working out of the box (see [Test an app](https://libmodulor.c100k.eu/docs/guides/test-app)). The `GenerateAppsTests` CLI command now generates a default `Configurator.ts` if it does not exist yet.

Moved all the targets of a product into a dedicated `targets` dir so they are not mixed with other types of directories you might have in a product (e.g. specific utilities, implementations, etc.).

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.25.0...master

## v0.25.0 (2025-12-21)

**Highlights**

- Added use case summary in the auto-generated app docs : In addition to the existing mermaid diagram, there is now a summary of the lifecyle, input and output in a dedicated table
    - Example : https://github.com/c100k/libmodulor/tree/42fd11307cdd9f8cdec19b4de75d4959bc9f9a9e/examples/apps/Spotify#createalbum
- Improved the `File` data type
    - Changed the property `path` to `uri` to conform to the `FormData` spec (this is a breaking change)
    - Simplified the declaration by inlining the accepted types via `accept` instead of `type.allowed` (this is also a breaking change)
    - Added `maxSizeInBytes` and `minSizeInBytes` for size validation
- Added `getConstraintsForHuman` to format constraints for the end user in the targets. For instance :
    - For `FreeTextShort`, it displays `Max length: 150` 🇬🇧 when present
    - For `File`, it displays `Max size: 8MB - Accepted types: application/png, application/jpg` 🇬🇧 when present
    - Applied to the `react-native-pure` and `react-native-web` targets (see `UCFormFieldHelp.tsx`)

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.24.0...master

## v0.24.0 (2025-12-07)

**Highlights**

- Introduced `babel`, `vite` plugins and `webpack` loader => https://libmodulor.c100k.eu/docs/guides/bundle-target
- Introduced the `node-stricli-cli` target using @bloomberg's `stricli` library
- Introduced the `Playground` example, runnable locally, to play with all the features of `libmodulor` => https://libmodulor.c100k.eu/docs/examples/Playground
- Improved apps testing by making sure non-english languages are fully translated
- Improved apps testing performance by optimizing use cases testing using the `stream` transport
- Introduced `de` 🇩🇪 and `es` 🇪🇸 locales (see them in action in the `Playground`)

Some breaking changes but at the very low level. If your apps break, just follow the TypeScript errors and you should be good to go.

Also bumped React versions for the infamous [React2Shell vulnerability](https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components).

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.23.0...master

## v0.23.0 (2025-11-11)

See all the changes here : https://github.com/c100k/libmodulor/compare/v0.22.0...master

## v0.22.0 (2025-10-25)

**Added**

- Add `verbose` option to `CreateProject` : `pnpm libmodulor CreateProject --outPath ~/Downloads --projectName libmodulor-test --verbose`
- Add stream ability to `LLMManager`
- Introduce stream output to use cases : set `transportType: 'stream'` in `ucd.def.http` and send partial output in your `ServerMain` so your clients can start showing data before the processing is done
- Use stream from client to server
- Add `FakeClockManager` and `FakeLLMManager` to `std` : they are now centralized so they can be reused by all the apps instead of duplicating them
- Handle targets without fetch stream capabilities
- Stream responses in cli targets
- Add ability to abort UC execution

## v0.21.0 (2025-08-19)

**BREAKING**

- Infer UC input field type without explicit generic when using `UC` methods like `inputField`, `reqVal0`, `rVal0`, `rValArr` : simply fix the TypeScript errors by removing the generic (e.g `uc.reqVal<DateISO8601>('from')` => `uc.reqVal('from')`)
- Change `UCInputField.setValue` to `UCInputField.setVal`, `UCInputField.addVal`, `UCInputField.rmVal` : simply fix the TypeScript errors by replacing `setValue` to the appropriate method. Also, `UCInputFieldChangeOperator` has been removed as it became useless. If you created custom `UCForm` field controls, you need to call the appropriate method to set the value in the field.

**Added**

- Add overrides to `rVal0` to avoid non null assertion

**Fixed**

- Display expected falsy values in violation

**Misc**

- Expose `TGitSSHURLConstraints`

## v0.20.0 (2025-07-26)

**Added**

- Add ability to stream data in `ShellCommandExecutor`
- Stream output with color when using the `TestApp` command
- Check app sources before executing the test in `TestApp` : this allows to spot errors earlier and avoid cryptic exec errors when the sources are not valid (don't forget to re-generate the tests with `pnpm libmodulor GenerateAppsTests` and use `--updateSnapshots` the next time you call `TestApp --appName YourApp`)

**Misc**

- Add the `Toolbox` app to `examples` (for docs)
- Expose `UC_POLICY_FILE_NAME_EXT` and `UC_POLICY_FILE_NAME_SUFFIX` in the convention
- Move `examples/embedded` to `examples/standalone`
- Add the `GeocodeAddress` UCD to `Toolbox` (for docs)
- Add the `MyRunningMap` app to `examples` (for docs)
- Harmonize `examples` apps testing

## v0.19.0 (2025-06-20)

**BREAKING**

- Introduce `Initializable.initSync()` : useful for contexts where async is not available (e.g. Cloudflare workers initialization) => To address, simply add the method in the concerned implementations. You can leave it empty, re-use the same logic as your existing `init()` if its core is not async, or copy it and adapt it to make it sync. If you want to forbid its usage, use `throw new NotCallableError<this>('initSync', 'init', 'async-only');`
- Introduce `ServerManager.mountSync()` : useful for contexts where async is not available (e.g. Cloudflare workers initialization) => To address, simply add the method in the concerned implementations. You can leave it empty, re-use the same logic as your existing `mount()` if its core is not async, or copy it and adapt it to make it sync. If you want to forbid its usage, use `throw new NotCallableError<this>('mountSync', 'mount', 'async-only');`
- Change `uc_data_store_ucs_dataset_name` default value from `use-cases` to `uc_executions` : if you relied on the default value and want to keep it, explicitly set `uc_data_store_ucs_dataset_name` in your settings. If you want the new name, rename your existing collection to the new name
- Make `UCDataStore` compliant with `Initializable` : rename `install` to `init`, add `initSync` and rename `initTx` to `startTx`

**Added**

- Introduce `target/edge-worker-hono-server` to be able to deploy easily on Cloudflare Workers
- Introduce `NotAvailableError` for better semantics and more meaningful error messages
- Introduce `NotImplementedError` for better semantics and more meaningful error messages
- Init `i18nManager` in `MCPServerBooter` and `NodeCoreCLIManager` : you can remove any initialization made before executing those

**Fixed**

- Update `UCOutputBuilder` total when removing

**Misc**

- Extract server targets functions for better reusability

## v0.18.1 (2025-06-11)

**Misc**

- Adjust `CreateProject` biome config

## v0.18.0 (2025-06-11)

**Misc**

- Switch to `react-jsx` (instead of `react`) : the targets relying on React now use `react/jsx-runtime` instead of the legacy `React.createElement`
- Upgrade to `biome` `2.0.0`
- Reduce usage of `useLiteralKeys`

## v0.17.0 (2025-06-02)

**BREAKING**

- Make `target/react-native-pure` and `target/react-web-pure` components stylable : by using the new `<StyleContextProvider style={...style} />` you can customize how the elements render inside `<UCPanel />`. You can even use `renderFormFieldControl` to customize the form controls rendered according to the field (e.g. name, type, etc.)

## v0.16.0 (2025-05-27)

**BREAKING**

- Make `pnpm` (in replacement of `yarn`) the default package manager in `npx libmodulor CreateProject`

## v0.15.0 (2025-05-25)

**Added**

- In `LLMManager`, allow to pass the `apiKey` directly in the request. It precedes the settings value defined at the implementation level
- In `target/react`, add optional `className` to stylable components
- In `target/web`, handle use case input field initial value
- Add `Embedded` use case examples in the docs

## v0.14.0 (2025-05-24)

- Introduce `useAction` for react targets : it's a use case agnostic way of invoking an action

## v0.13.1 (2025-05-02)

**Fixed**

- Disable TypeScript [incremental](https://www.typescriptlang.org/tsconfig/#incremental) when analyzing app sources in automated test

## v0.13.0 (2025-04-25)

**Added**

- Introduce `target/node-hono-server` allowing you to expose a server using [Hono](https://hono.dev) in addition to the existing implementations based on [express](https://expressjs.com) and [next.js](https://nextjs.org)

**Misc**

- Upgrade `examples/supertrader` to rn `react-native@0.79.x` and `expo@53.x`

## v0.12.0 (2025-04-13)

**BREAKING**

- Upgrade to inversify 7 : In addition to bumping the dependency, checkout the [migration guide](https://inversify.io/docs/guides/migrating-from-v6) and this [discussion](https://github.com/inversify/InversifyJS/discussions/1765)
- In `FSManager`, add ability to `touch` file from `ArrayBuffer` : If you have a custom implementation, handle the new generic and handle both type of content

**Added**

- Introduce `ServerRequestHandler` : Used in `NodeExpressServerManager` and all the upcoming server targets, it contains everything needed to execute a use case on a server. You can use it to implement your own server (e.g. `Fastify` and so on)
- Introduce `NextJSServerManager` and `NextJSAPIRouteHandler` : Used to execute use cases within a [Next.js route handler](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)

**Fixed**

- Handle body with only one file in `target/node-express-server`

**Misc**

- Showcase empty state and usage of more daisyUI components (e.g. loaders) in `examples/supertrader`
- Replace `path` by `parentPath` in `NodeFSManager`
- Prefix internal server error in dev mode
- Write uc input file instead of cp when in memory
- Create server tmp dir at startup if not present

## v0.11.1 (2025-04-03)

**Fixed**

- Ajust `appPath` in `yarn libmodulor TestApp` command

## v0.11.0 (2025-04-03)

**BREAKING**

- Remove `ContainerPrinter` : It was using internals of inversify v6. These internals are not present anymore in v7 and the maintainers were not convinced about adding something to list the bindings of a container. In prevision of the upgrade to v7, unfortunately, we remove it to keep things simple
- Upgrade to express 5 : Unless you extended `NodeExpressServerManager` and did some special stuff, this should be transparent to you. Except bumping the version to `5.1.0`, there should be nothing to do. Otherwise, check the excellent [migration guide](https://expressjs.com/en/guide/migrating-5.html)

**Fixed**

- Return early when parent data type validation is not ok
- Adjust the `npx libmodulor CreateProject` command

**Misc**

- Analyze the web bundle of `examples/supertrader` (`(cd examples/supertrader && yarn build:analyze:web)`)
- Include data-types tables in `llms.txt`
- Update UC input field when forcing the value in `rInput` (e.g. boolean set to false or array set to empty)

## v0.10.0 (2025-03-28)

**Added**

- Introduce `UCOutputFieldValueFragment` in `target/react` and `UCOutputFieldValue` in `target/react-(native|web)-pure` to display uc values using the `fmt()` method of each data type. `TBoolean.fmt()` has been adapted to display `✔️` when `true`, instead of `true|false` which are not very user friendly in a UI
- Introduce `Year` data type

**Fixed**

- Adjust `fmt` of `THostPort` and `TTimestamp` (they shouldn't be formatted as numbers) and `tName` of `TEmbeddedObject`

**Misc**

- Update `examples/supertrader` to showcase type semantics and displaying UC output fields according to the definition
- In `target/react`, make `useUCOR` return a `Part0` always set : you can remove all the now obsolete patterns like `if (listItemsPart0)`, `listItemsPart0 &&`, `listItemsPart0?.`, `listItemsPart0!.` in your React components relying on `useUCOR`. Also expose the function signatures used by `useUC` and `useUCOR` to make them easily passable as children props
- List base and final data types directly in the documentation => https://libmodulor.c100k.eu/docs/references/data-types

## v0.9.0 (2025-03-20)

**BREAKING**

- Move `bindServer` to `libmodulor/node-express`. The following dependencies (`jose`) are now optional. You can remove them if you're using `libmodulor/node` elements in non server targets like `cli`
- Upgrade to `fast-check` [v4](https://fast-check.dev/docs/migration-guide/from-3.x-to-4.x) : Re-generate your tests with `yarn libmodulor GenerateAppsTests` to get the changes adapted to this version

**Misc**

- Make `buffer`, `fast-check` and `vitest` deps optional : basic uses of `libmodulor` do not require them (see https://libmodulor.c100k.eu/docs/examples/Basic as an example). You can remove them if you're not using the automated tests
- Add `ListOrdersUCD` and `CancelOrderUCD` to `examples/supertrader` to showcase data fetching, aggregate building, sensitive use cases, test flows, etc.
- Remove linter config from examples (linting from repo root folder)
- Use `debug` instead of `trace` in `ConsoleLogger`

## v0.8.0 (2025-03-13)

**BREAKING**

- Move `NodeExpressServerManager` to a dedicated export (`libmodulor/node` => `libmodulor/node-express`). The following dependencies (`cookie-parser`, `express`, `express-fileupload` and `helmet`) are now optional. You can remove them if you're using `libmodulor/node` elements in non server targets like `cli`
- Do not enforce `dt` and `policies` folders in app src : place everything that **is not** `*UCD` and `*ServerMain` into `lib` the way you prefer
- Check app src folder contents : it must contain only the elements allowed by the spec (Re-generate your tests with `yarn libmodulor GenerateAppsTests` to enforce the new rule)

**Misc**

- Introduce new "Basic" example showing all the primitives in action in one single `.ts` file
- Move `examples/libmodulor-tuto` to `examples/supertrader`
- Add `llms.txt` to docs at https://libmodulor.c100k.eu/llms.txt

## v0.7.0 (2025-03-07)

**Added**

- Make `npx libmodulor CreateProject` more generic : you can now customize the `initialCommit` (default is `chore: initial commit`), the `pkgManagerBin` (default is `yarn`, works with `npm`, `pnpm`, `bun`, etc.), the `scmBin` (default is `git`)

**Fixed**

- Derandomize UC input before snapshotting in tests : after the upgrade to TS 5.8, snapshotting a UC including a File as input would break as a new `state` property has appeared with a dynamic `lastModified` property

**Misc**

- Move the documentation with concepts, examples, guides and references to https://libmodulor.c100k.eu

## v0.6.1 (2025-02-28)

**Fixed**

- Create project with the latest version

## v0.6.0 (2025-02-28)

**BREAKING**

- Extract common react elements on web and rn, renaming some of the props : check the new props names and the new `validateFormField` to simplify your overrides
- Remove `helper` from the exports map : it makes no sense to expose it as it is an executable (see `npx libmodulor` below)

**Added**

- Introduce the `npx libmodulor CreateProject` command
- Introduce `select` to target `react-web-pure` : it now renders an HTML `select` when the UC input field `hasOptions()`

**Misc**

- Bump `react` to `19.0.0`
- Add a new "Style the web Target" tutorial step showing how to use `tailwindcss` and `daisyUI` to provide custom components

## v0.5.0 (2025-02-24)

**BREAKING**

- Replace `.js` by `.ts` for `ProductManifest`

**Added**

- Introduce a 3<sup>rd</sup> implementation of `LLMManager` (`OllamaLLMManager`) to run models locally
- Introduce `LLMManager` with 2 implementations (`MistralAILLMManager` and `OpenAILLMManager`)

**Misc**

- Simplify the signature of `UCDef.ext.http.transform` removing the generic `T` return
- Add JSDocs and comments for a better in-place documentation (i.e. in .d.ts files)
- Add the Tutorial code in the repo at `examples/libmodulor-tuto` and add a new "Expose a rn Target" step

## v0.4.0 (2025-01-31)

**feat(target): introduce react-native-pure**

To help with the creation of specific targets, we've added a new one : `react-native-pure`. It's as simple as `react-web-pure`, with no specific UI style. It's a good starting point to take inspiration to create your own GUI target, with your own style.

**Misc**

- Introduced Guides in docs for more advanced scenarios (e.g. Create a target) (https://github.com/c100k/libmodulor/pull/10)
- Improved the docs for a better readability (https://github.com/c100k/libmodulor/pull/10)

## v0.3.0 (2025-01-23)

**feat(uc): introduce alternate mounting point**

Added a new property `UCDef.ext.http.mountAlsoAt` to be able to define path aliases. See the comment below to understand why.

```typescript
/**
 * The path on which the use case should also mounted at
 *
 * This is typically used when the mounting point is changed and you want to maintain a "legacy" endpoint for clients having
 * a different release cycle than the server (e.g. a mobile app), who are still calling the old endpoint.
 */
mountAlsoAt?: UCHTTPMountingPoint[];
```

**feat(uc): add id to fields in UCOutputReader**

The `UCOutputReader` automatically builds a fields list based on the `UCDef.io.o` `fields` and `order`. Although being a technical value, it's sometimes useful to get the `id` as a field as well as all the other fields explicitly defined. Hence the addition of `id` to the fields list.

## v0.2.0 (2025-01-20)

It's finally here ! Very first version of the library with all the primitives discussed in the documentation.

Check it out, play with it, break it, have fun !

Note that the code is not available yet on GitHub but it will be very soon.

## v0.1.0 (2025-01-17)

First release with the documentation and a stub entrypoint.
