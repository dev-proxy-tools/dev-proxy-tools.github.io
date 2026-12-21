// Built-in plugins shipped in DevProxy.Plugins. `since` marks plugins added in 2026.
// `docs: false` marks plugins without a documentation page yet.

export const pluginCategories = [
  { id: 'Behavior', label: 'Behavior', blurb: 'Inject errors, latency and rate limits' },
  { id: 'Mocking', label: 'Mocking', blurb: 'Answer requests without the real API' },
  { id: 'Reporting', label: 'Reporting', blurb: 'Analyze recorded traffic' },
  { id: 'Guidance', label: 'Guidance', blurb: 'Flag API best-practice issues' },
  { id: 'Generation', label: 'Generation', blurb: 'Create files from traffic' },
  { id: 'Inspection', label: 'Inspection', blurb: 'Look at traffic as it happens' },
  { id: 'Manipulation', label: 'Manipulation', blurb: 'Change requests in flight' },
  { id: 'Reporters', label: 'Reporters', blurb: 'Write reports to disk' },
] as const;

export interface PluginInfo {
  name: string;
  category: (typeof pluginCategories)[number]['id'];
  description: string;
  since?: string;
  docs?: boolean;
}

export const plugins: PluginInfo[] = [
  { name: 'GenericRandomErrorPlugin', category: 'Behavior', description: 'Fail a percentage of requests with errors from your own errors file.' },
  { name: 'GraphRandomErrorPlugin', category: 'Behavior', description: 'Fail requests with Microsoft Graph errors and throttling.' },
  { name: 'LatencyPlugin', category: 'Behavior', description: 'Delay responses by a random time between minMs and maxMs.' },
  { name: 'RateLimitingPlugin', category: 'Behavior', description: 'Simulate rate limits with headers, remaining quota and 429 responses.' },
  { name: 'RetryAfterPlugin', category: 'Behavior', description: 'Fail requests that ignore a Retry-After header your app received.' },
  { name: 'LanguageModelFailurePlugin', category: 'Behavior', description: 'Make LLM responses fail in realistic ways, like hallucinations or ignored instructions.' },
  { name: 'LanguageModelRateLimitingPlugin', category: 'Behavior', description: 'Token-based rate limits for LLM APIs.' },
  { name: 'MockResponsePlugin', category: 'Mocking', description: 'Return responses from a mocks file.' },
  { name: 'CrudApiPlugin', category: 'Mocking', description: 'A working in-memory CRUD API backed by a JSON file.' },
  { name: 'OpenApiMockResponsePlugin', category: 'Mocking', description: 'Mock an API from its OpenAPI spec.', since: 'v4.1', docs: false },
  { name: 'OAuthProviderMockPlugin', category: 'Mocking', description: 'A mock OAuth 2.0 and OpenID Connect provider.', since: 'v4.2 beta', docs: false },
  { name: 'WebSocketMockResponsePlugin', category: 'Mocking', description: 'Answer WebSocket messages with mocked frames.', since: 'v4.0' },
  { name: 'MockStdioResponsePlugin', category: 'Mocking', description: 'Mock stdio responses, for example from an MCP server.', since: 'v2.1' },
  { name: 'GraphMockResponsePlugin', category: 'Mocking', description: 'Mocks that understand Microsoft Graph batch requests.' },
  { name: 'EntraMockResponsePlugin', category: 'Mocking', description: 'Mock Microsoft Entra token responses.' },
  { name: 'OpenAIMockResponsePlugin', category: 'Mocking', description: 'Answer OpenAI-style requests with a local or hosted language model.' },
  { name: 'AuthPlugin', category: 'Mocking', description: 'Require API keys or OAuth tokens on mocked APIs.' },
  { name: 'MockRequestPlugin', category: 'Mocking', description: 'Send a request to your app on demand, like a webhook.' },
  { name: 'OpenApiValidationPlugin', category: 'Reporting', description: 'Check requests and responses against OpenAPI specs.', since: 'v4.1', docs: false },
  { name: 'ExecutionSummaryPlugin', category: 'Reporting', description: 'Summarize recorded requests and messages.' },
  { name: 'UrlDiscoveryPlugin', category: 'Reporting', description: 'List every URL your app called.' },
  { name: 'MinimalPermissionsPlugin', category: 'Reporting', description: 'Minimal API permissions based on an OpenAPI spec.' },
  { name: 'MinimalPermissionsGuidancePlugin', category: 'Reporting', description: 'Compare token permissions with the ones your app needed.' },
  { name: 'GraphMinimalPermissionsPlugin', category: 'Reporting', description: 'Minimal Microsoft Graph permissions for recorded calls.' },
  { name: 'GraphMinimalPermissionsGuidancePlugin', category: 'Reporting', description: 'Flag excessive Microsoft Graph permissions.' },
  { name: 'MinimalCsomPermissionsPlugin', category: 'Reporting', description: 'Minimal SharePoint CSOM permissions.' },
  { name: 'ApiCenterMinimalPermissionsPlugin', category: 'Reporting', description: 'Minimal permissions using Azure API Center definitions.' },
  { name: 'ApiCenterProductionVersionPlugin', category: 'Reporting', description: 'Warn about calls to non-production API versions.' },
  { name: 'GraphMissingPermissionsGuidancePlugin', category: 'Guidance', description: 'Explain which Microsoft Graph permission a failed call was missing.', since: 'v4.1', docs: false },
  { name: 'CachingGuidancePlugin', category: 'Guidance', description: 'Warn about repeated calls that you could cache.' },
  { name: 'GraphSdkGuidancePlugin', category: 'Guidance', description: 'Suggest the Microsoft Graph SDK for better error handling.' },
  { name: 'GraphSelectGuidancePlugin', category: 'Guidance', description: 'Suggest $select to get smaller responses.' },
  { name: 'GraphBetaSupportGuidancePlugin', category: 'Guidance', description: 'Warn about Microsoft Graph beta endpoints.' },
  { name: 'GraphClientRequestIdGuidancePlugin', category: 'Guidance', description: 'Suggest sending client-request-id headers.' },
  { name: 'GraphConnectorGuidancePlugin', category: 'Guidance', description: 'Check Microsoft Graph connector schemas.' },
  { name: 'ODataPagingGuidancePlugin', category: 'Guidance', description: 'Flag incorrect OData paging.' },
  { name: 'ODSPSearchGuidancePlugin', category: 'Guidance', description: 'Suggest Microsoft Search instead of deprecated OneDrive and SharePoint search.' },
  { name: 'HarGeneratorPlugin', category: 'Generation', description: 'HAR file of recorded traffic, with secrets redacted.' },
  { name: 'HttpFileGeneratorPlugin', category: 'Generation', description: '.http file you can replay in your editor.' },
  { name: 'OpenApiSpecGeneratorPlugin', category: 'Generation', description: 'OpenAPI spec inferred from traffic.' },
  { name: 'TypeSpecGeneratorPlugin', category: 'Generation', description: 'TypeSpec definitions inferred from traffic.' },
  { name: 'MockGeneratorPlugin', category: 'Generation', description: 'Mocks file from recorded traffic.' },
  { name: 'ApiCenterOnboardingPlugin', category: 'Generation', description: 'Find APIs not yet registered in Azure API Center.' },
  { name: 'DevToolsPlugin', category: 'Inspection', description: 'Inspect traffic in Chrome or Edge DevTools.' },
  { name: 'OpenAITelemetryPlugin', category: 'Inspection', description: 'OpenTelemetry traces and costs for LLM calls.' },
  { name: 'OpenAIUsageDebuggingPlugin', category: 'Inspection', description: 'CSV of LLM token usage and rate limit headers.' },
  { name: 'RewritePlugin', category: 'Manipulation', description: 'Rewrite URLs and request headers.' },
  { name: 'JsonReporter', category: 'Reporters', description: 'Write reports as JSON.' },
  { name: 'MarkdownReporter', category: 'Reporters', description: 'Write reports as Markdown.' },
  { name: 'PlainTextReporter', category: 'Reporters', description: 'Write reports as plain text.' },
];

export const docsLink = (name: string) => `https://go.devproxy.net?go=${name.toLowerCase()}`;
