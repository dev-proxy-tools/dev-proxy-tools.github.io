---
title: "Dev Proxy in 2026: a year in review"
description: "16 stable releases, a proxy engine of our own, mocks and validation from OpenAPI specs, and a Dev Proxy that scripts and coding agents can run on their own. Here's how Dev Proxy changed in 2026."
date: 2026-12-21
author: "Waldek Mastykarz"
tags: ["retrospective"]
image: "/blog/images/dev-proxy-2026-wrapped/cover.webp"
---

What a year! In 2026 we shipped 16 stable releases of Dev Proxy, from v2.1 in January to v4.1 in December, plus the first beta of v4.2.

<picture>
  <source media="(max-width: 559px)" srcset="/blog/images/dev-proxy-2026-wrapped/by-the-numbers-mobile.webp" width="1120" height="1470">
  <img src="/blog/images/dev-proxy-2026-wrapped/by-the-numbers.webp" width="1536" height="1304" loading="lazy" alt="16 stable releases, two major versions and 407 pull requests. April led with four releases in ten days.">
</picture>

Looking back, the year tells a story in five chapters. Here are the highlights.

### **Built for automation (v2.1 to v2.4)**

At the start of the year, you mostly ran Dev Proxy in a terminal and watched what happened. That changed fast.

- **Configuration hot reload** in v2.1 restarts Dev Proxy when you change your config, so you no longer stop and start it while you iterate.
- **YAML configuration** and **detached mode** in v2.2 let you write configs the way you prefer and run Dev Proxy in the background.
- **Structured JSON output** in v2.2 and v2.3 made Dev Proxy's output something scripts and agents can parse.
- **Stdio proxying** in v2.1 brought Dev Proxy to MCP servers and other tools that talk over standard input and output.
- A **Dev Proxy skill for coding agents** in v2.4 taught agents how to use Dev Proxy well.

<img src="/blog/images/dev-proxy-2026-wrapped/command-line.webp" width="1320" height="476" loading="lazy" alt="devproxy --detach --output json followed by an abbreviated JSON result.">

**Why this matters:** Dev Proxy went from a tool you drive to a tool that scripts and coding agents can drive for you.

### **Open for extension (v3.0 to v3.3)**

In May, we published **DevProxy.Abstractions on NuGet**, so building a custom plugin is now just a package reference. We added **API key authentication** for CRUD APIs, support for the new **QUERY** HTTP method, and a way to **recover the system proxy** if Dev Proxy ever stops unexpectedly.

In September, v3.3.1 secured the **Dev Proxy API** with a token. The CLI reads it for you, so `devproxy status`, `stop` and `logs` keep working, and other local processes and web pages can't control Dev Proxy.

### **A new engine (v4.0)**

October brought the biggest change in Dev Proxy's history. We replaced the library at its heart with **our own proxy engine built on Kestrel**. It brought **WebSocket** inspection and mocking, **child process watching**, and mocks and errors that behave exactly like a real API.

It also broke custom plugins, which now use Dev Proxy's own HTTP model. We think it was worth it: plugins no longer depend on the engine underneath. Want to know how the engine works? Read [How Dev Proxy's new proxy engine works](/blog/how-dev-proxys-new-proxy-engine-works/).

<picture>
  <source media="(max-width: 559px)" srcset="/blog/images/dev-proxy-2026-wrapped/major-versions-mobile.webp" width="1120" height="1010">
  <img src="/blog/images/dev-proxy-2026-wrapped/major-versions.webp" width="1536" height="525" loading="lazy" alt="v3.0.0: DevProxy.Abstractions on NuGet, May 28. v4.0.0: Kestrel proxy engine, October 29.">
</picture>

### **Agent-ready and OpenAPI-native (v4.1)**

In December, v4.1 made OpenAPI specs first-class. **OpenApiMockResponsePlugin** mocks an API straight from its spec, and **OpenApiValidationPlugin** checks traffic against it. You can **bring your own language model** for realistic mock data.

<picture>
  <source media="(max-width: 559px)" srcset="/blog/images/dev-proxy-2026-wrapped/openapi-mobile.webp" width="1120" height="1100">
  <img src="/blog/images/dev-proxy-2026-wrapped/openapi.webp" width="1536" height="762" loading="lazy" alt="OpenAPI mocking and validation, plus hosted OpenAI-compatible and Azure OpenAI models.">
</picture>

You can also use **environment variables** in your config files and get **JSON output** from every command. Dev Proxy now uses **up to half the memory** it used before.

That brings us to two major releases, eight minor releases and six patches. For every change, release by release, visit [What's new](/whats-new/).

<a href="/blog/images/dev-proxy-2026-wrapped/releases.webp">
  <picture>
    <source media="(max-width: 559px)" srcset="/blog/images/dev-proxy-2026-wrapped/releases-mobile.webp" width="1120" height="2508">
    <img src="/blog/images/dev-proxy-2026-wrapped/releases.webp" width="1536" height="1264" loading="lazy" alt="Open the full-size calendar of all 16 stable releases from January 28 to December 9.">
  </picture>
</a>

### **Evidence, not logs (v4.2 beta)**

The last chapter is still being written. Until now, finding out whether your app handled the errors Dev Proxy injected meant reading logs, where an injected 429 looks just like a real failure. v4.2.0-beta.1 introduces **run verdicts**: Dev Proxy separates the faults it injected on purpose from the checks plugins made, and gives you a verdict and an exit code that CI and coding agents can act on.

We're also working on `devproxy run`, which starts a private Dev Proxy, runs your command through it, and returns the verdict. You can [try the verdicts interactively](/how-it-works/#verdicts) on the How Dev Proxy works page.

### **Thank you**

None of this happens without you. Thank you for every issue, discussion, pull request, and for trying our alphas and betas against your own apps. Your feedback shaped every release this year.

<picture>
  <source media="(max-width: 559px)" srcset="/blog/images/dev-proxy-2026-wrapped/contributors-mobile.webp" width="1120" height="828">
  <img src="/blog/images/dev-proxy-2026-wrapped/contributors.webp" width="1536" height="542" loading="lazy" alt="Contributors @waldekmastykarz and @garrytrinder, joined by first-time contributors @niteshsinghal85, @AndresAFaes and @AronUJVARY.">
</picture>

See you in 2027! In the meantime, [share your feedback](https://github.com/dotnet/dev-proxy/discussions) on GitHub, and explore [What's new](/whats-new/) and [How Dev Proxy works](/how-it-works/).
