# libmodulor

[![npm version](https://img.shields.io/npm/v/libmodulor.svg?style=for-the-badge&color=blue)](https://www.npmjs.com/package/libmodulor)
[![license](https://img.shields.io/badge/license-LGPL-green.svg?style=for-the-badge)](https://github.com/c100k/libmodulor/blob/master/LICENSE)

**Write a use case once. Get an HTTP API, a CLI, an MCP server and a UI.**

`libmodulor` is a TypeScript library. You describe what your users can do, one action at a time (e.g. _Shorten a URL_), with its input, output and access rules.
Then you expose it on any platform without rewriting it.

The same `ShortenURL` use case, as an HTTP API :

```sh
curl -X POST -H "Content-Type: application/json" -H "X-API-Key: UNSAFE_CHANGE_ME" -d '{"url":"not-a-url"}' http://localhost:7443/api/v1/Links_ShortenURL
# ❌ {"message":"Url must be a valid URL"}
```

As a CLI :

```sh
bun src/products/LinkShortener/targets/node-core-cli/index.ts Links_ShortenURL --url https://github.com/c100k/libmodulor
# ✅ {"parts":{"_0":{"items":[{"code":"fzmo2z", ...}],"total":1}}}
```

As an MCP tool, in Claude or any MCP client :

```text
Can you shorten https://github.com/c100k/libmodulor for me ?
```

It also runs on Next.js, Hono (Node.js or edge workers), gRPC, React on the web and React Native on mobile. See [Targets](https://libmodulor.c100k.eu/docs/references/targets).

## What you get for free

- **Validation** : the input is checked with the same rules on the client and on the server
- **Tests** : a test suite is generated and run for every use case, with every kind of user and with random inputs
- **Documentation** : a README with a sequence diagram for every use case, and OpenAPI specs for server targets
- **AI-ready** : every use case is an MCP tool, without writing any glue code

## When to use it

- You build a SaaS, an internal tool or a business application and want the logic in one place
- You want to expose an existing domain to AI agents through MCP
- You need the same features on several platforms (API, CLI, web, mobile)

It is not a UI kit nor a full-stack framework that decides everything for you. You keep your stack, `libmodulor` keeps your business logic independent from it.

> [!WARNING]
> The project is still in active development. Although already used in pilot projects, it's not suitable for all production scenarios yet.
> Being developed by only one person, it may keep going for years or stop at any time.
> In the meantime, it's still a "research project" that needs improvement. Thus, it will be subject to BREAKING CHANGES as long as the version is not `1.0.0`.
> All that said, the end goal is really to have a **production-grade library** to help everyone build **quality projects faster**.

## Links

- [Website](https://libmodulor.c100k.eu)
- [Documentation](https://libmodulor.c100k.eu/docs)
- [Concepts > Philosophy](https://libmodulor.c100k.eu/docs/concepts/philosophy)
- [Examples > Playground](https://libmodulor.c100k.eu/docs/examples/Playground)
- [Guides > Create a project](https://libmodulor.c100k.eu/docs/guides/create-project)

## Getting Started

Build a link shortener with one use case and expose it as an HTTP API, a CLI and an MCP server.

This guide takes 5 minutes max.

With `libmodulor`, you write your business logic once, as use cases, with explicit business data types.
From there, you get validation, tests and documentation for free, and you expose the same use cases on any platform (server, CLI, MCP, web, mobile...) without rewriting them.

We are going to write one use case, `ShortenURL`, that takes a URL and returns a short code.
Then we expose it on three targets without changing a single line of it.

You need [Node.js](https://nodejs.org), [pnpm](https://pnpm.io) and [Bun](https://bun.sh) (we use it to run TypeScript directly).

### Project

```sh
pnpm dlx libmodulor CreateProject --projectName link-shortener
cd link-shortener
```

Check [Create a project](https://libmodulor.c100k.eu/docs/guides/create-project) for the details.

### App

An app groups use cases. Let's create one named `Links`, with a use case named `ShortenURL`.

```sh
pnpm libmodulor CreateApp --appName Links
pnpm libmodulor CreateUC --appName Links --ucName ShortenURL
```

The use case is registered in the app's `manifest` with the `Create` action.
On a server target, it means it's mounted on `POST`. That's exactly what we want.

### Use case

The CLI generated a placeholder with a `foo` field. Replace it with a `url` as input and a `code` as output.

🔖 `src/apps/Links/src/ucds/ShortenURLUCD.ts`

```ts
import {
    EverybodyUCPolicy,
    type FreeTextShort,
    SendClientMain,
    TFreeTextShort,
    TURL,
    type UCDef,
    type UCInput,
    type UCInputFieldValue,
    type UCOPIBase,
    type URL,
} from 'libmodulor';

import { Manifest } from '../manifest.js';
import { ShortenURLServerMain } from './ShortenURLServerMain.js';

export interface ShortenURLInput extends UCInput {
    url: UCInputFieldValue<URL>;
}

export interface ShortenURLOPI0 extends UCOPIBase {
    code: FreeTextShort;
}

export const ShortenURLUCD: UCDef<ShortenURLInput, ShortenURLOPI0> = {
    io: {
        i: {
            fields: {
                url: {
                    type: new TURL(),
                },
            },
        },
        o: {
            parts: {
                _0: {
                    fields: {
                        code: {
                            type: new TFreeTextShort(),
                        },
                    },
                },
            },
        },
    },
    lifecycle: {
        client: {
            main: SendClientMain,
            policy: EverybodyUCPolicy,
        },
        server: {
            main: ShortenURLServerMain,
            policy: EverybodyUCPolicy,
        },
    },
    metadata: Manifest.ucReg.ShortenURL,
};
```

`TURL` is one of the [existing data types](https://libmodulor.c100k.eu/docs/references/data-types). It already knows what a valid URL looks like, so you get the validation for free.

The policy is `EverybodyUCPolicy` : no need to be signed in to shorten a link.

The client simply sends the use case to the server. The server generates the code and saves it.

🔖 `src/apps/Links/src/ucds/ShortenURLServerMain.ts`

```ts
import { inject, injectable } from 'inversify';
import {
    type CryptoManager,
    type FreeTextShort,
    type UCData,
    type UCMain,
    type UCMainInput,
    type UCManager,
    type UCOutput,
    UCOutputBuilder,
} from 'libmodulor';

import type { ShortenURLInput, ShortenURLOPI0 } from './ShortenURLUCD.js';

export interface ShortenURLData extends UCData {
    code: FreeTextShort;
}

@injectable()
export class ShortenURLServerMain
    implements UCMain<ShortenURLInput, ShortenURLOPI0>
{
    constructor(
        @inject('CryptoManager') private cryptoManager: CryptoManager,
        @inject('UCManager') private ucManager: UCManager,
    ) {}

    public async exec({
        uc,
    }: UCMainInput<ShortenURLInput, ShortenURLOPI0>): Promise<
        UCOutput<ShortenURLOPI0>
    > {
        /// Generate a random code
        const code = await this.cryptoManager.randomString(6);

        /// Save the code along with the URL
        const { aggregateId } = await this.ucManager.persist<
            ShortenURLInput,
            ShortenURLData,
            ShortenURLOPI0
        >(uc, { code });

        return new UCOutputBuilder<ShortenURLOPI0>()
            .add({
                code,
                id: aggregateId,
            })
            .get();
    }
}
```

`CryptoManager` and `UCManager` are injected. You don't instantiate anything, the target provides the implementations (see [Dependency injection](https://libmodulor.c100k.eu/docs/concepts/dependency-injection)).

`persist` saves the execution in the `UCDataStore` : the input (`url`) and the data (`code`). It's in memory by default, which is fine to get started.

The `/// ` comments are not regular comments. We'll see why right below.

Check [Create a use case](https://libmodulor.c100k.eu/docs/guides/create-use-case) for everything a use case can do.

### Tests

We haven't exposed anything yet, and yet we can already test the use case. Without writing a single test.

```sh
pnpm libmodulor TestApp --appName Links
```

`libmodulor` knows everything about the use case : its input, its output, its policies, its data types.
So it generates the test suite for you and runs it with [vitest](https://vitest.dev).

```text
 ✓ Check > Sources should be valid
 ✓ Check > Folder should be valid
 ✓ Check > Manifest should be valid
 ✓ Check > I18n should be valid
 ✓ Check > index should be valid
 ✓ Check > Use Cases > 'ShortenURL' > should be valid
 ✓ Run > Use Cases > 'ShortenURL' > should execute with auth 'ADMIN' and input 'ALL_WITH_EXAMPLES'
 ✓ Run > Use Cases > 'ShortenURL' > should execute with auth 'ANONYMOUS' and input 'ALL_WITH_EXAMPLES'
 ✓ Run > Use Cases > 'ShortenURL' > should execute with auth 'REGULAR' and input 'ALL_WITH_EXAMPLES'
 ...
 ✓ Run > Use Cases > 'ShortenURL' > should execute with monkey testing

      Tests  16 passed (16)
```

The use case is executed with every kind of user (anonymous, regular, admin), with valid inputs taken from the data types examples, and with garbage (monkey testing).
Outputs are asserted with snapshots, so the next time you change something, you'll know exactly what broke.

It also generates `src/apps/Links/README.md`, documenting the use case with a sequence diagram.
This is where the `/// ` comments end up :

```mermaid
sequenceDiagram
    actor User
    User->>+Client: ✏️ Fill<br/>url: URL
    User->>Client: ↩️ Submit
    Client->>Client: 🔐 Check policy "Everybody"
    break when any validation fails
        Client-->User: show failure
    end
    Client->>+Server: 📤 Send<br/>url: URL
    Server->>Server: 🔐 Check policy "Everybody"
    break when any validation fails
        Server-->User: show failure
    end
    Server->>Server: Generate a random code
    Server->>Server: Save the code along with the URL
    Server-->>-Client: 👍 OK<br/>code: FreeTextShort<br/>id: UUID
    Client-->>-User: 👍 OK
```

Auto tested, auto documented. Check [Test an app](https://libmodulor.c100k.eu/docs/guides/test-app) to go further (flows, seeds, side effects, etc.).

### Product

A product assembles apps. It's what end users actually use.

```sh
pnpm libmodulor CreateProduct --productName LinkShortener
pnpm libmodulor RegisterApp --appName Links --productName LinkShortener
```

As the CLI reminds you, spread the app's `i18n` in the product's `i18n`.

🔖 `src/products/LinkShortener/i18n.ts`

```ts
import type { ProductI18n } from 'libmodulor';
import { I18nEN } from 'libmodulor/locales/en';

import { I18n as LinksI18n } from '../../apps/Links/index.js';

export const I18n = {
    en: {
        ...I18nEN,
        ...LinksI18n.en,
        p_desc: '',
        p_slogan: '',
    },
} satisfies ProductI18n;
```

### Targets

This is where things get interesting. Let's expose the same product on three targets.

```sh
pnpm libmodulor CreateTarget --productName LinkShortener --targetName node-express-server
pnpm libmodulor CreateTarget --productName LinkShortener --targetName node-core-cli
pnpm libmodulor CreateTarget --productName LinkShortener --targetName node-mcp-server-stdio
```

Make sure everything compiles.

```sh
pnpm test
```

All the commands below are run from the root of the project.

#### node-express-server

We use [Express](https://expressjs.com) here, but it's just one option. Without touching the use case, you could use instead :

- [`node-core-http-server`](https://github.com/c100k/libmodulor/tree/master/dist/esm/target/node-core-http-server) : plain [Node.js HTTP](https://nodejs.org/api/http.html), no framework
- [`node-hono-server`](https://github.com/c100k/libmodulor/tree/master/dist/esm/target/node-hono-server) : [Hono](https://hono.dev) on Node.js
- [`edge-worker-hono-server`](https://github.com/c100k/libmodulor/tree/master/dist/esm/target/edge-worker-hono-server) : [Hono](https://hono.dev) on an edge worker (e.g. Cloudflare Workers)
- [`nextjs-server`](https://github.com/c100k/libmodulor/tree/master/dist/esm/target/nextjs-server) : [Next.js](https://nextjs.org)
- [`node-grpc-server`](https://github.com/c100k/libmodulor/tree/master/dist/esm/target/node-grpc-server) : [gRPC](https://grpc.io) instead of HTTP

`node-core-http-server`, `node-express-server` and `node-hono-server` can also expose the use cases as an MCP server over HTTP, next to the regular API.

Check [Targets](https://libmodulor.c100k.eu/docs/references/targets) for the full list and what each one supports.

Start the server.

```sh
bun src/products/LinkShortener/targets/node-express-server/index.ts
```

Call it with `curl`.

```sh
curl -X POST -H "Content-Type: application/json" -H "X-API-Key: UNSAFE_CHANGE_ME" -d '{}' http://localhost:7443/api/v1/Links_ShortenURL
# ❌ {"message":"Url must be filled"}

curl -X POST -H "Content-Type: application/json" -H "X-API-Key: UNSAFE_CHANGE_ME" -d '{"url":"not-a-url"}' http://localhost:7443/api/v1/Links_ShortenURL
# ❌ {"message":"Url must be a valid URL"}

curl -X POST -H "Content-Type: application/json" -H "X-API-Key: UNSAFE_CHANGE_ME" -d '{"url":"https://github.com/c100k/libmodulor"}' http://localhost:7443/api/v1/Links_ShortenURL
# ✅ {"parts":{"_0":{"items":[{"code":"jjbp4b","id":"33c02b9e-22c5-4a13-9e04-1909595efc7e"}],"total":1}}}
```

The `X-API-Key` is the public API key every server target checks by default. `UNSAFE_CHANGE_ME` is the default value. As its name says, change it before going anywhere near production (see the `settings` section of [Create a target](https://libmodulor.c100k.eu/docs/guides/create-target)).

Keep the server running. The two targets below are clients : they send the use case to it.

#### node-core-cli

```sh
bun src/products/LinkShortener/targets/node-core-cli/index.ts Links_ShortenURL --url not-a-url
# ❌ Url must be a valid URL

bun src/products/LinkShortener/targets/node-core-cli/index.ts Links_ShortenURL --url https://github.com/c100k/libmodulor
# ✅ {"parts":{"_0":{"items":[{"code":"fzmo2z","id":"dc61f5d7-6541-407d-b5d8-f5581f6741dc"}],"total":1}}}
```

The use case is mounted as the `Links_ShortenURL` command and its `url` input field as the `--url` flag.
The input is validated before anything is sent to the server, with the same rules as on the server side.

#### node-mcp-server-stdio

Register the MCP server in your MCP client. For example in [Claude Desktop](https://claude.ai/download) :

```sh
nano ~/Library/Application\ Support/Claude/claude_desktop_config.json
```

```json
{
    "mcpServers": {
        "link-shortener": {
            "command": "bun",
            "args": [
                "--tsconfig-override",
                "/ABSOLUTE_PATH_TO/link-shortener/tsconfig.json",
                "/ABSOLUTE_PATH_TO/link-shortener/src/products/LinkShortener/targets/node-mcp-server-stdio/index.ts"
            ]
        }
    }
}
```

Restart Claude Desktop. `Links_ShortenURL` is available as a tool.

```text
Can you shorten https://github.com/c100k/libmodulor for me ?
```

### What's next

The use case did not change once. Only the targets did. That's the whole point.

A shortener that cannot resolve its codes is not very useful. Try adding a `ResolveURL` use case on your own : it takes a `code` and returns the `url`.

Then :

- Translate the labels (`Url` => `URL`) in [Translate an app](https://libmodulor.c100k.eu/docs/guides/translate-app)
- Expose it in a browser or on mobile like in the [Playground](https://libmodulor.c100k.eu/docs/examples/Playground)
- Bundle it for production in [Bundle a target](https://libmodulor.c100k.eu/docs/guides/bundle-target)

## 👨‍💻 Contribute

If you think you can help in any way, feel free to contact me (cf. `author` in `package.json`). I'd love to chat.

## ⚖️ License

[LGPL-3.0](./LICENSE)
