---
title: "How Dev Proxy's new proxy engine works"
description: "In v4.0 we replaced the library at the heart of Dev Proxy with our own engine built on Kestrel. Here's what happens to a request now, and why we built it this way."
date: 2026-12-21
author: "Waldek Mastykarz"
tags: ["engineering"]
image: "/blog/images/how-dev-proxys-new-proxy-engine-works.webp"
---

In [Dev Proxy v4.0.0](/blog/dev-proxy-v4-0-0-with-kestrel-based-proxy-engine-and-websocket-support/) we replaced the library at the heart of Dev Proxy with our own proxy engine built on Kestrel, the web server that ships with .NET. The release notes covered what changed for you. In this post, we look under the hood: what happens to a request now, and why we built the engine this way.

If you prefer to explore, we built an interactive version of this post. On [How Dev Proxy works](/how-it-works/) you can follow a request step by step in four scenarios.

### **Why we built our own engine**

Since its first release, Dev Proxy used Titanium.Web.Proxy, later maintained as Unobtanium, to intercept traffic. It got us far, but we kept hitting its limits. WebSockets were hard to support. Some behavior we wanted to fix lived inside the library. And plugins depended on the library's types, so we couldn't change the engine without breaking every custom plugin.

Kestrel gave us a fast, secure foundation that the .NET team maintains. On top of it, we wrote the parts that make Dev Proxy a proxy: deciding what to intercept, reading HTTP, and running plugins. The pull request that switched engines touched 238 files, and we backed it with parity tests for the engine and integration tests for individual plugins.

### **Deciding before decrypting**

When your app calls an HTTPS API through a proxy, it first asks the proxy to open a tunnel with `CONNECT api.contoso.com:443`. Then it starts a TLS handshake. The first message of that handshake, the ClientHello, says which host the app wants and which protocols it supports.

Dev Proxy reads the ClientHello without consuming it and decides whether to look inside. It passes the connection through untouched when:

- no URL in `urlsToWatch` could match the host
- the app supports only HTTP/2, like gRPC clients do
- you limited Dev Proxy to specific processes with `--watch-pids` or `--watch-process-names`, and this connection comes from another process

When Dev Proxy passes a connection through, it relays the encrypted bytes and never sees the content. Plugins don't run, and your app never sees a Dev Proxy certificate.

**Why this matters:**

Dev Proxy only touches traffic you asked it to watch. Other sites keep working while Dev Proxy runs, without certificate errors, and gRPC calls keep working too.

### **Speaking HTTP/1.1 on purpose**

For connections Dev Proxy decrypts, it creates a certificate for the host, signed by its own root certificate, and caches it. During the handshake, Dev Proxy offers only HTTP/1.1. Apps that support both HTTP/1.1 and HTTP/2, which is almost all of them, pick HTTP/1.1.

Dev Proxy then reads requests with its own HTTP/1.1 reader. One connection can carry many requests, and each goes through the plugin pipeline separately.

**Why this matters:**

Plugins see every request the same way, regardless of how the app would have talked to the API. That's what lets a single plugin mock, fail or inspect any request reliably.

### **Running plugins**

For each request, Dev Proxy first checks the URL your app requested against `urlsToWatch`. Since v4.2.0-beta.1, it uses the original URL, even when **RewritePlugin** sends the request somewhere else, so a rewrite can't change whether Dev Proxy watches a request.

If the URL matches, every enabled plugin gets the request in the order you listed them. A plugin can delay it, change it, or answer it. The first plugin that answers wins: the plugins after it that could answer step aside. If no plugin answers, Dev Proxy forwards the request to the API.

Either way, plugins get the response before your app does, and once more after your app has it. That means reports include mocked responses the same way they include real ones. If a plugin throws an exception, Dev Proxy logs it and runs the next plugin, so one broken plugin doesn't stop the others.

### **Forwarding requests**

When Dev Proxy forwards a request, it adds a `Via` header so the API can tell the request went through a proxy. It recomputes the `Host` and `Content-Length` headers from the final URL and body, so they're always correct, even after a plugin changed the request.

Streaming responses, like tokens from a language model, go to your app as they arrive. WebSocket connections are relayed frame by frame, which is what made **WebSocketMockResponsePlugin** possible.

### **What it changed for plugin authors**

Before v4, plugins worked with types from the previous proxy library. Now they get a `ProxySession` from Dev Proxy's own HTTP model. That was a breaking change for custom plugins, and one of the reasons v4 is a major version. Because plugin code no longer depends on the engine underneath, we can keep improving the engine without breaking your plugins.

The hooks themselves didn't change. A plugin still handles requests before Dev Proxy forwards them, changes responses before your app gets them, and analyzes recorded traffic when you stop recording. If you're new to building plugins, start with [creating a custom plugin](https://learn.microsoft.com/microsoft-cloud/dev/dev-proxy/how-to/create-custom-plugin?WT.mc_id=devproxy-site-blog).

### **What it made possible**

Owning the engine let us ship things that were hard or impossible before:

- **WebSocket** inspection and mocking in v4.0
- Watching traffic from **child processes** of the apps you watch
- Mocks and errors that behave **exactly like a real API**, down to headers and status codes
- **Up to half the memory** use in v4.1
- **Run verdicts** in v4.2, which build on the engine knowing exactly which requests it watched, which it answered, and which it passed through

### **See it for yourself**

Open [How Dev Proxy works](/how-it-works/), pick a scenario, and press Play to watch a request travel through the engine. To see everything we shipped this year, visit [What's new](/whats-new/).

As always, we'd love to hear what you think. [Share your feedback](https://github.com/dotnet/dev-proxy/discussions) on GitHub.
