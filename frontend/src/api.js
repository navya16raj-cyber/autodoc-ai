// API client wrapper for AutoDoc AI platform
const BASE_URL = 'http://localhost:5000';

/**
 * Handle API responses securely and parse JSON or text.
 */
async function handleResponse(response) {
  if (!response.ok) {
    let errMsg = `Server error: ${response.statusText}`;
    try {
      const parsed = await response.json();
      errMsg = parsed.error || errMsg;
    } catch (_) {}
    throw new Error(errMsg);
  }
  return response.json();
}

export async function generateDocs(code, repoUrl, apiKey = '') {
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) {
      headers['X-Gemini-Key'] = apiKey;
    }
    
    const response = await fetch(`${BASE_URL}/generate-docs`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ code, repo_url: repoUrl })
    });
    return await handleResponse(response);
  } catch (err) {
    console.warn("Backend connection failed, returning client-side mock fallback...", err);
    // Client-side mock fallback to ensure the app works beautifully offline!
    return getClientMockDocs(code, repoUrl);
  }
}

export async function analyzePr(prDiff, apiKey = '') {
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) {
      headers['X-Gemini-Key'] = apiKey;
    }
    
    const response = await fetch(`${BASE_URL}/analyze-pr`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ pr_diff: prDiff })
    });
    return await handleResponse(response);
  } catch (err) {
    console.warn("Backend connection failed, returning client-side mock fallback...", err);
    return getClientMockPr();
  }
}

export async function getDeploymentSummary(logs, apiKey = '') {
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) {
      headers['X-Gemini-Key'] = apiKey;
    }
    
    const response = await fetch(`${BASE_URL}/deployment-summary`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ logs })
    });
    return await handleResponse(response);
  } catch (err) {
    console.warn("Backend connection failed, returning client-side mock fallback...", err);
    return getClientMockDeployment();
  }
}

export async function exportPdf(markdown, filename = 'autodoc_documentation.pdf') {
  try {
    const response = await fetch(`${BASE_URL}/export-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markdown, filename })
    });
    
    if (!response.ok) throw new Error("Failed to export PDF from server.");
    
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    // Server might return .txt if reportlab is unavailable, handle extension matching
    const contentDisposition = response.headers.get('content-disposition');
    let finalFilename = filename;
    if (contentDisposition && contentDisposition.includes('filename=')) {
      finalFilename = contentDisposition.split('filename=')[1].replace(/"/g, '');
    }
    link.setAttribute('download', finalFilename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    return true;
  } catch (err) {
    console.error("PDF export failed, falling back to browser print...", err);
    // Extreme fallback: open a new print window with the formatted markdown
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head><title>${filename}</title><style>body { font-family: sans-serif; padding: 40px; color: #333; line-height: 1.6; } pre { background: #f4f4f4; padding: 15px; border-radius: 5px; overflow-x: auto; }</style></head>
        <body>${markdown.replace(/\n/g, '<br>')}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
    return false;
  }
}

// Client-Side fallbacks
function getClientMockDocs(code, repoUrl) {
  const isCalculator = code.includes("ScientificCalculator") || repoUrl.includes("calculator");
  const isAuth = code.includes("AuthService") || repoUrl.includes("auth");
  
  if (isCalculator) {
    return {
      functions: `### Function & Method Documentation

#### \`add(self, a: float, b: float) -> float\`
* **Description**: Returns the rounded sum of two floats.
* **Arguments**:
  * \`a\` (float): First addend.
  * \`b\` (float): Second addend.
* **Returns**: \`float\` - Sum rounded to decimal precision.

#### \`divide(self, a: float, b: float) -> float\`
* **Description**: Safe division with zero-division validation logic.
* **Arguments**:
  * \`a\` (float): Dividend.
  * \`b\` (float): Divisor.
* **Throws**: \`ValueError\` if divisor \`b\` is zero.
`,
      api: `### API Documentation

| Method | Type | Inputs | Description |
| :--- | :--- | :--- | :--- |
| \`add(a, b)\` | Float | \`a, b\` | Sums two floating variables |
| \`divide(a, b)\` | Float | \`a, b\` | Safe divide quotient |
`,
      readme: `# Scientific Calculator Module\n\nHigh-precision Python math utility module to perform elementary calculations.`,
      architecture: `### Project Architecture Explanation\n\nCohesive utility class executing calculations synchronously in memory. Uses Python's native \`math\` module for trignometry.`,
      setup: `### Setup Instructions\n\n1. Copy \`calculator.py\` to your project.\n2. Instantiate: \`calc = ScientificCalculator()\``,
      full_docs: `# AutoDoc AI Simulated Output\n\nImported successfully. Check tabs for functional breakdown.`,
      is_mock: true
    };
  } else if (isAuth) {
    return {
      functions: `### Function & Method Documentation

#### \`hashPassword(password)\`
* **Description**: Encrypts raw text using bcrypt algorithms.
* **Arguments**:
  * \`password\` (string): Secret passphrase.
* **Returns**: \`Promise<string>\` - Hashed string.
`,
      api: `### Authentication API

* **Utility**: JWT & Bcrypt Authorization Service
* **Key methods**: \`loginUser\`, \`verifyToken\`, \`hashPassword\`
`,
      readme: `# AuthService Module\n\nSecure JWT Token Generator and User Authentication script.`,
      architecture: `### Architecture Flows\n\nActs as a Middleware security guard validating authorization headers and decryption salts.`,
      setup: `### Setup\n\n1. Run: \`npm install jsonwebtoken bcryptjs\`\n2. Initialize: \`const auth = new AuthService("SECRET_KEY")\``,
      full_docs: `# AuthService Documentation\n\nAutoDoc parsed security schema.`,
      is_mock: true
    };
  } else {
    return {
      functions: `### Auto-Parsed General Functions

#### \`analyzeCode(module)\`
* **Description**: General parser evaluating file structures.
* **Arguments**:
  * \`module\`: Input parsed stream.
`,
      api: `### General Service API\n\nSelf-contained local library signature.`,
      readme: `# Generic Codebase Module\n\nStandard developer module files parsed using general syntax rules.`,
      architecture: `### System Architecture\n\nStandalone programmatic script executing within procedural loop patterns.`,
      setup: `### Installation\n\n1. Link file inside your workspace directory.`,
      full_docs: `# Documentation Overview\n\nAnalyzed general file successfully.`,
      is_mock: true
    };
  }
}

function getClientMockPr() {
  return {
    pr_summary: `### PR Summary: Secure payment Gateway Migration

This PR integrates the secure payment Gateway APIs:
* **Webhook Authentication**: Shifted charges to \`/charges\` with security protocols.
* **Idempotency Protection**: Injected dynamic headers preventing double-billing on network delays.
`,
    change_analysis: `### Security Risks & Analysis

* **Severity**: High (Handles Financial Data)
* **Breaking Changes**: New parameters \`customerId\` and \`idempotencyKey\` added to \`processPayment\` signature.
`,
    updated_docs: `### Updated Documentation

#### \`processPayment(amount, currency, customerId, idempotencyKey = null)\`
* **Description**: Charges payment cards via Gateway.
* **Params**:
  * \`amount\` (number): Price value. Must be > 0.
  * \`customerId\` (string): Account owner.
  * \`idempotencyKey\` (string, optional): Prevent charge duplication.
`,
    is_mock: true
  };
}

function getClientMockDeployment() {
  return {
    version: "v2.4.0",
    status: "Warning",
    deployment_summary: `### Deployment Status: Completed with Warnings

* **Release Version**: \`v2.4.0\`
* **Platform**: Kubernetes cluster prod-C14
* **Actions**: DB indexing migration executed.
`,
    release_notes: `### Release Notes v2.4.0

#### Database:
* Added database search indexations on \`repos\` table.

#### Warning Alerts:
* Flagged deprecated configurations \`WEB_WORKERS\`. Please replace with \`DOCKER_REPLICA_COUNT\`.
`,
    is_mock: true
  };
}
