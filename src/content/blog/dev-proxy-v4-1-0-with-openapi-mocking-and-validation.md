---
title: "Dev Proxy v4.1.0 with OpenAPI mocking and validation"
description: "Dev Proxy v4.1.0 mocks APIs straight from their OpenAPI specs, validates your traffic against them, explains Microsoft Graph 403 errors, supports hosted language models, and runs faster on less memory."
date: 2026-12-09
author: "Waldek Mastykarz, Garry Trinder"
tags: ["release"]
image: "/blog/images/v4-1-0.png"
---

We're excited to announce **Dev Proxy v4.1.0!** Got an OpenAPI spec? Dev Proxy can now turn it into a working mock API and check that your app and the API stick to the contract. We've also made Dev Proxy faster, lighter, and easier to automate, so it works just as well in CI and with AI agents as it does on your machine.

### **In this version:**

- Mock APIs from their OpenAPI specs with the new **OpenApiMockResponsePlugin**
- Validate API traffic against OpenAPI specs with the new **OpenApiValidationPlugin**
- Understand Microsoft Graph `403 Forbidden` errors with **GraphMissingPermissionsGuidancePlugin**
- Bring your own language model: hosted OpenAI-compatible endpoints and Azure OpenAI
- Per-mock failure rates in **MockResponsePlugin**
- Environment variables in config and data files
- Trusting the Dev Proxy certificate on Linux with `devproxy cert ensure`
- Authentication, parameters, and headers in generated OpenAPI specs
- Up to half the memory, faster mocks, and no network needed for schema validation at startup
- New commands for scripts, CI, and AI agents
- Support for .NET 11

---

### **Mock any API from its OpenAPI spec**

Building against an API that isn't ready yet, or one you can't call from your dev machine? If you have its OpenAPI spec, you now have a mock. The new **OpenApiMockResponsePlugin** reads a JSON or YAML spec, from a local file or a URL, and responds to matching requests:

```json
{
  "plugins": [
    {
      "name": "OpenApiMockResponsePlugin",
      "enabled": true,
      "pluginPath": "~appFolder/plugins/DevProxy.Plugins.dll",
      "configSection": "openApiMock"
    }
  ],
  "openApiMock": {
    "specFile": "openapi.yaml"
  }
}
```

Dev Proxy matches requests to the operations in the spec and returns the success response the spec defines. For the response body, it uses the examples from the spec. If there aren't any, it asks your configured language model to generate realistic data, so a `givenName` looks like a name and `mail` looks like an email address. It validates what the model returns against the response schema. Without a language model, or when the model's output doesn't match, Dev Proxy generates values from the schema itself.

Requests that don't match the spec go to the real API. Dev Proxy caches generated responses so repeated calls are fast, and reloads the spec when you change it.

**Why this matters:** you can start building your app the moment you have an API contract, without waiting for the backend or writing mocks by hand. Thanks to [@svrooij](https://github.com/svrooij) for suggesting this feature!

### **Validate API traffic against OpenAPI specs**

Does your app call the API the way the spec says? Does the API respond the way it promised? The new **OpenApiValidationPlugin** checks every intercepted request and response against your local OpenAPI specs and tells you where they don't match:

- Paths, methods, status codes, and content types that aren't in the spec
- Missing required parameters, unknown query parameters, and parameter values with the wrong type
- Request and response bodies that don't match their schemas, including `oneOf` with a `discriminator`

```json
"openApiValidationPlugin": {
  "specFiles": [ "api.yaml" ],
  "specsFolder": "specs"
}
```

Dev Proxy shows the issues for each request as it happens, and adds a full report when you stop recording. Mocked and simulated responses are validated too, so you'll know when your mocks drift away from the real API.

### **Know why Microsoft Graph returned 403**

A `403 Forbidden` from Microsoft Graph tells you that something's wrong, but not what. The new **GraphMissingPermissionsGuidancePlugin** reads the permissions on your access token, looks up which permissions the endpoint needs, and tells you exactly what's missing:

```text
fail  ╰ GraphMissingPermissionsGuidancePlugin: Request failed with 403 Forbidden because the access token doesn't have the permissions required to call GET /me/messages. Delegated permissions on the token: openid, User.Read. Add the least privileged permission: Mail.ReadBasic. Alternatively, use one of the following higher-privileged permissions: Mail.Read, Mail.ReadWrite. ...
```

It handles delegated and application permissions, personal Microsoft accounts, and requests in `$batch`. It also catches common gotchas, like using `User.Read` to read another user's profile. If your token already has the right permission, the plugin tells you to look for the cause elsewhere. The plugin is on by default in the `microsoft-graph` and `m365` presets.

We've also fixed how Dev Proxy reads Microsoft Graph URLs with parentheses, such as `users('id')`, `applications(appId='...')`, and `delta()`. The Graph permissions plugins used to skip these requests, and now they analyze them just like the real Microsoft Graph endpoints they represent.

### **Bring your own language model**

Dev Proxy uses language models to generate mock data, like in the new **OpenApiMockResponsePlugin**. Until now, that meant running a model locally. Now you can use any hosted OpenAI-compatible endpoint, such as OpenAI, GitHub Models, or OpenRouter, or Azure OpenAI. Use the new `apiKey` setting and keep the key out of your config file with `@env:`:

```json
"languageModel": {
  "enabled": true,
  "client": "AzureOpenAI",
  "url": "https://contoso.openai.azure.com/openai/v1/",
  "model": "gpt-4o-mini",
  "apiKey": "@env:AZURE_OPENAI_API_KEY"
}
```

When Dev Proxy starts, it checks the model without sending a billable completion request.

### **Per-mock failure rates**

Real APIs don't fail every time. Use the new `rate` property on a mock in **MockResponsePlugin** to set how often it applies, from `0` to `100` percent. When the mock doesn't apply, the request goes to the next matching mock, the next plugin, or the real API. Use it to return an error for only some calls to an endpoint and test how your app recovers. Thanks to [@Adam-it](https://github.com/Adam-it) for requesting this feature!

### **Environment variables in config and data files**

Use `${VAR_NAME}` in your Dev Proxy config and in plugin data files, such as mocks, errors, and CRUD API definitions. Dev Proxy replaces them with values from `--env`, the `env` section of your config, or your environment when it loads the file. Your API URLs, tenant IDs, and secrets stay out of the files you commit. If you need a literal `${VAR}`, write `$${VAR}`.

The older `@VAR` and `{VAR}` placeholders in the API Center and minimal permissions plugins still work, but Dev Proxy now shows a deprecation warning when you use them.

### **Trust the Dev Proxy certificate on Linux**

`devproxy cert ensure` and `devproxy cert remove` now trust and untrust the Dev Proxy root certificate on Linux. Dev Proxy adds it to the system store on Debian, Ubuntu, Fedora, RHEL, and Arch, and to your browsers' certificate store when `certutil` is installed. No more copying certificates and running `update-ca-certificates` yourself. Thanks to [@plachance-q1](https://github.com/plachance-q1) for requesting this feature!

### **More complete generated OpenAPI specs**

**OpenApiSpecGeneratorPlugin** now includes authentication in the specs it generates. It detects API keys, bearer tokens, and Microsoft Entra ID tokens, and adds the matching security schemes to the spec. API keys passed in the query string no longer end up in your spec. Thanks to [@pkbullock](https://github.com/pkbullock) for requesting this feature!

We've also fixed a bug where the plugin dropped query, header, and path parameters, response headers, and response bodies from generated specs.

### **Faster and lighter**

Dev Proxy runs alongside your app all day, so it should stay out of your way. In this version, we've:

- **Cut memory use by up to half under load.** Dev Proxy now uses the workstation garbage collector, which fits a developer tool better. With a 5 MB mocks file, memory after three hot reloads dropped from about 600 MB to 182 MB.
- **Stopped hot reload from keeping old copies of your config in memory.** Memory stays flat no matter how often you change your config.
- **Served mocks faster.** With 100 wildcard mocks, Dev Proxy handles 4x more requests per second. Large request and response bodies use less memory and pass through faster.
- **Removed network calls from startup.** Dev Proxy now ships its JSON schemas and validates your config and data files locally. Your mocks and errors also load when a schema can't be downloaded, and the check for a new version no longer delays startup.
- **Made `--detach` and `devproxy stop` faster,** and kept the system proxy registered across hot reloads instead of turning it off and on.
- **Stopped creating a root certificate for every command.** Running `devproxy --version` no longer creates a certificate on your machine.

### **Built for scripts, CI, and AI agents**

More of you run Dev Proxy from scripts, pipelines, and coding agents. We've made it easier to automate:

- `devproxy validate` checks your config, including plugin config sections, without starting Dev Proxy.
- `devproxy plugin list` lists the plugins you can use, including those in your own plugin assemblies.
- `devproxy cert export` writes the root certificate to a file, so your pipeline can trust Dev Proxy without a running instance.
- `devproxy system-proxy reset` restores your system proxy settings if Dev Proxy crashed or was killed. Dev Proxy now also restores the proxy settings you had before it started, like a corporate proxy, instead of turning the system proxy off.
- `--report-dir` and the `reportsFolder` setting choose where reports go. When you stop recording through the Dev Proxy API, the response lists the reports Dev Proxy wrote.
- `devproxy api show` describes the parameters, request body, and responses of every endpoint.
- `--help` and plugin errors link to the matching docs page.
- `--output json` now covers `stop`, `jwt create`, `config validate`, and command-line errors, and always prints results, whatever log level you set.
- When the port Dev Proxy needs is in use, you get a clear message with the next step instead of a stack trace.
- Only one Dev Proxy instance at a time can be the system proxy.

### **Changes to be aware of**

A few changes might affect how you run Dev Proxy today.

#### **CI defaults**

**What changed:** When the `CI` environment variable is set, Dev Proxy no longer registers itself as the system proxy or installs its root certificate by default.

**Impact:** If your pipeline relies on either one, set `asSystemProxy` and `installCert` to `true` in your config file or pass `--as-system-proxy true --install-cert true`.

#### **Subcommands come first**

**What changed:** Subcommands must now be the first argument. Subcommands like `devproxy api show` also print plain messages, without the `info` label on every line.

**Impact:** Change commands like `devproxy --log-level debug api show` to `devproxy api show --log-level debug`.

#### **URL discovery report**

**What changed:** **UrlDiscoveryPlugin** with **JsonReporter** now writes valid JSON to `UrlDiscoveryPlugin_JsonReporter.json`, instead of JSON with comments in a `.jsonc` file.

**Impact:** If your scripts read the `.jsonc` file, point them to the new file name. The `urlsToWatch` array is unchanged, and you can parse it with any JSON tool.

#### **Garbage collector**

**What changed:** Dev Proxy uses the workstation garbage collector instead of the server garbage collector.

**Impact:** Dev Proxy uses much less memory. If you run heavy load tests through Dev Proxy and need maximum throughput, switch back with the `DOTNET_gcServer=1` environment variable.

### **Support for .NET 11**

Dev Proxy now runs on .NET 11. If you build custom plugins, the **DevProxy.Abstractions** package targets both .NET 10 and .NET 11. On macOS, Dev Proxy now needs macOS 15 or later.

### **More fixes**

- `devproxy stdio` handles JSON-RPC messages that arrive together, so **MockStdioResponsePlugin** mocks MCP servers reliably.
- `devproxy --detach` no longer hangs scripts that capture its output on Windows.
- Dev Proxy no longer mistakes an unrelated process for a running instance when the operating system reuses its process ID.
- Null entries in mocks, errors, and other data files are skipped with a warning instead of crashing the plugin.
- **ExecutionSummaryPlugin** no longer reports timestamps and URLs under an `Unknown` category.
- `--discover false` no longer turns on discovery mode.
- Out-of-range `port` and `apiPort` values show a clear error instead of crashing Dev Proxy.
- The root certificate API endpoint uses `crt` by default, accepts `pem`, and returns a `.crt` file name.
- Dev Proxy prints the logs of failed and cancelled requests and frees their memory.

### **Thank you, contributors**

Many of the features in this release started as your ideas. A big thank you to:

- [@svrooij](https://github.com/svrooij) for suggesting mocking APIs from their OpenAPI specs
- [@Adam-it](https://github.com/Adam-it) for requesting failure rates for individual mocks
- [@plachance-q1](https://github.com/plachance-q1) for asking us to automate trusting the certificate on Linux
- [@pkbullock](https://github.com/pkbullock) for requesting authentication in generated OpenAPI specs

---

## Dev Proxy Toolkit

[Dev Proxy Toolkit](https://marketplace.visualstudio.com/items?itemName=garrytrinder.dev-proxy-toolkit) is an extension that makes it easier to work with Dev Proxy from within Visual Studio Code. Alongside the new release of Dev Proxy, we've also released a new version of the toolkit, v1.42.0.

In this version, we've:

- Updated all snippets to use the Dev Proxy v4.1.0 schemas

Checkout out the [changelog](https://marketplace.visualstudio.com/items/garrytrinder.dev-proxy-toolkit/changelog) for more information on changes and bug fixes.

---

### **Why upgrade to v4.1.0?**

✅ **Mock from the contract** - turn any OpenAPI spec into a working mock API  
✅ **Catch contract drift** - validate requests and responses against your OpenAPI specs  
✅ **Fix Graph permissions faster** - know exactly which permission a 403 needs  
✅ **Your model, your choice** - use hosted OpenAI-compatible endpoints or Azure OpenAI  
✅ **Faster and lighter** - up to half the memory, faster mocks, and no network calls for schema validation at startup  
✅ **Ready for automation** - new commands and reliable JSON output for scripts, CI, and AI agents

### **Try it now**

Download **Dev Proxy v4.1.0** today and build better API-connected applications with confidence!

Got feedback or ideas? [Join us](https://github.com/dotnet/dev-proxy/discussions) and be part of the conversation.
