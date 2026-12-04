// Google tag bootstrap, kept in a file rather than inline so the Content
// Security Policy can forbid inline scripts (`script-src 'self' ...` without
// 'unsafe-inline'). Inline is what CSP most needs to block: it is how an
// injected <script> would execute.
window.dataLayer = window.dataLayer || [];
function gtag() {
  dataLayer.push(arguments);
}
gtag('js', new Date());
gtag('config', 'G-N7XSDJ7LRR');
