import os
import re
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from dotenv import load_dotenv
import io
import json
import zipfile
import requests

# Load environment variables
load_dotenv()

# Try to import ReportLab for PDF generation
try:
    from reportlab.lib.pagesizes import letter
    from reportlab.lib import colors
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Preformatted
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY
    REPORTLAB_AVAILABLE = True
except ImportError:
    REPORTLAB_AVAILABLE = False

# Try to import Google Generative AI
try:
    import google.generativeai as genai
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False

app = Flask(__name__)
# Enable CORS for all routes (to support local React server communication)
CORS(app)

# Initialize global Gemini configuration if key is present
API_KEY = os.environ.get("GEMINI_API_KEY")
if GEMINI_AVAILABLE and API_KEY:
    genai.configure(api_key=API_KEY)

# Helper function to call Gemini model
def generate_content_with_gemini(prompt, api_key_override=None):
    key = api_key_override or API_KEY
    if not GEMINI_AVAILABLE or not key:
        return None
    try:
        genai.configure(api_key=key)
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"Gemini API Error: {str(e)}")
        return None

def escape_for_reportlab(text):
    """
    Safely escape XML characters that break ReportLab Paragraph blocks
    while keeping allowed inline HTML styles.
    """
    # 1. Escape XML characters
    text = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    # 2. Restore allowed style tags
    text = text.replace("&lt;b&gt;", "<b>").replace("&lt;/b&gt;", "</b>")
    text = text.replace("&lt;i&gt;", "<i>").replace("&lt;/i&gt;", "</i>")
    # 3. Restore font markup color tags
    text = re.sub(
        r'&lt;font face="Courier" size="9" color="#D97706"&gt;(.*?)&lt;/font&gt;',
        r'<font face="Courier" size="9" color="#D97706">\1</font>',
        text
    )
    # 4. Restore bullets
    text = text.replace("&amp;bull;", "&bull;")
    return text

# Fallback parser for markdown to simple ReportLab flowables
def build_pdf_from_markdown(markdown_text, buffer):
    if not REPORTLAB_AVAILABLE:
        # Extreme fallback to plain text if ReportLab is missing
        buffer.write(markdown_text.encode('utf-8'))
        buffer.seek(0)
        return

    doc = SimpleDocTemplate(
        buffer, 
        pagesize=letter,
        rightMargin=54, leftMargin=54, topMargin=54, bottomMargin=54
    )
    
    styles = getSampleStyleSheet()
    
    # Custom elegant color schemes
    PRIMARY_COLOR = colors.HexColor("#3B82F6") # Indigo Blue
    TEXT_COLOR = colors.HexColor("#1F2937")    # Dark Gray
    BG_CODE = colors.HexColor("#F3F4F6")       # Soft Light Gray
    BORDER_CODE = colors.HexColor("#E5E7EB")
    
    # Add custom styles if they don't exist
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=PRIMARY_COLOR,
        alignment=TA_CENTER,
        spaceAfter=20
    )
    
    h1_style = ParagraphStyle(
        'DocH1',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=PRIMARY_COLOR,
        spaceBefore=15,
        spaceAfter=10,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'DocH2',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=colors.HexColor("#4B5563"),
        spaceBefore=12,
        spaceAfter=6,
        keepWithNext=True
    )
    
    body_style = ParagraphStyle(
        'DocBody',
        parent=styles['BodyText'],
        fontName='Helvetica',
        fontSize=10.5,
        leading=15,
        textColor=TEXT_COLOR,
        spaceAfter=8,
        alignment=TA_LEFT
    )

    code_style = ParagraphStyle(
        'DocCode',
        fontName='Courier',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor("#111827"),
        backColor=BG_CODE,
        borderColor=BORDER_CODE,
        borderWidth=1,
        borderPadding=6,
        spaceBefore=6,
        spaceAfter=10
    )

    bullet_style = ParagraphStyle(
        'DocBullet',
        parent=body_style,
        leftIndent=15,
        firstLineIndent=-10,
        spaceAfter=4
    )

    story = []
    
    # Simple markdown line-by-line parser for ReportLab
    lines = markdown_text.split('\n')
    in_code_block = False
    code_block_content = []
    
    # Add main cover header
    story.append(Paragraph("AutoDoc AI Generated Documentation", title_style))
    story.append(Spacer(1, 15))
    
    for line in lines:
        stripped = line.strip()
        
        # Code block toggle
        if stripped.startswith("```"):
            if in_code_block:
                # End code block
                code_text = "\n".join(code_block_content)
                story.append(Preformatted(code_text, code_style))
                code_block_content = []
                in_code_block = False
            else:
                # Start code block
                in_code_block = True
            continue
            
        if in_code_block:
            code_block_content.append(line)
            continue
            
        # Headers
        if stripped.startswith("###"):
            text = stripped.lstrip("#").strip()
            story.append(Paragraph(escape_for_reportlab(text), h2_style))
        elif stripped.startswith("##"):
            text = stripped.lstrip("#").strip()
            story.append(Paragraph(escape_for_reportlab(text), h1_style))
        elif stripped.startswith("#"):
            text = stripped.lstrip("#").strip()
            story.append(Paragraph(escape_for_reportlab(text), title_style))
            
        # Bullets
        elif stripped.startswith("*") or stripped.startswith("-"):
            text = stripped.lstrip("*-").strip()
            # Basic bold parsing (**bold**)
            text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', text)
            text = re.sub(r'\*(.*?)\*', r'<i>\1</i>', text)
            story.append(Paragraph(escape_for_reportlab(f"&bull; {text}"), bullet_style))
            
        # Normal text
        elif stripped:
            # Basic bold and italic inline markup conversion
            text = re.sub(r'\*\frac{(.*?)\*\*}', r'<b>\1</b>', stripped)
            # Support standard double asters (**bold**)
            text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', stripped)
            text = re.sub(r'\*(.*?)\*', r'<i>\1</i>', text)
            text = re.sub(r'`(.*?)`', r'<font face="Courier" size="9" color="#D97706">\1</font>', text)
            story.append(Paragraph(escape_for_reportlab(text), body_style))
            
        else:
            story.append(Spacer(1, 5))
            
    doc.build(story)
    buffer.seek(0)


# Mock answers when Gemini is not available or credentials are blank
def get_mock_documentation(code_content, file_name="code"):
    # Detect language/context
    is_calculator = "ScientificCalculator" in code_content or "calculator.py" in code_content
    is_auth = "AuthService" in code_content or "authService.js" in code_content
    is_upload = "FileUploadController" in code_content or "FileUploadController.java" in code_content
    
    if is_calculator:
        return {
            "functions": """### Function & Method Documentation

#### `__init__(self, precision: int = 4)`
* **Description**: Initializes the calculator instance with decimal precision configs.
* **Arguments**:
  * `precision` (int): Number of decimal places to round calculations. Default is 4.
* **Returns**: None

#### `_log_operation(self, op: str, args: tuple, result: float)`
* **Description**: Internal logging utility mapping operations to historical logs.
* **Arguments**:
  * `op` (str): Operative name (e.g. 'add').
  * `args` (tuple): Operand numbers.
  * `result` (float): The calculated output.
* **Visibility**: Private (Internal use only)

#### `add(self, a: float, b: float) -> float`
* **Description**: Returns the rounded sum of two floats.
* **Arguments**:
  * `a` (float): First addend.
  * `b` (float): Second addend.
* **Returns**: `float` - Sum rounded to initialized decimal precision.

#### `divide(self, a: float, b: float) -> float`
* **Description**: Safe division with zero-division validation logic.
* **Arguments**:
  * `a` (float): Dividend.
  * `b` (float): Divisor.
* **Throws**: `ValueError` - If divisor `b` is zero.
* **Returns**: `float` - Quotient rounded to precision.

#### `calculate_circle_area(self, radius: float) -> float`
* **Description**: Computes circle boundaries area given radius.
* **Arguments**:
  * `radius` (float): Geometric radius.
* **Throws**: `ValueError` - If radius value is negative.
* **Returns**: `float` - Calculated circle area.
""",
            "api": """### API Documentation

This module exposes a scientific math interface. Since it's a direct library class, the program is structured as a class signature API.

| Resource Method | Parameter | Type | Required | Description |
| :--- | :--- | :--- | :--- | :--- |
| `add(a, b)` | `a, b` | Float | Yes | Sums two floating variables |
| `divide(a, b)` | `a, b` | Float | Yes | Divides `a` by `b` safely |
| `calculate_circle_area(r)`| `radius` | Float | Yes | Area computations |

#### Sample Invocation:
```python
calc = ScientificCalculator(precision=2)
result = calc.calculate_circle_area(5.0)
print(result) # Output: 78.54
```
""",
            "readme": """# Scientific Calculator Module

A lightweight, high-precision Python math utility module built to handle elementary operations and scientific circle calculations. Part of the core mathematical stack.

## Features
* Rounding configuration dynamically initialized on startup.
* Complete operation history logger.
* Robust mathematical exception handling.

## Usage
Import the calculator module and instantiate with desired precision.
""",
            "architecture": """### Project Architecture Explanation

```mermaid
graph TD
    Client[Application Code] --> Calc[ScientificCalculator Class]
    Calc --> History[(InMemory History Log)]
    Calc --> MathLib[Python math Native Module]
```
The design represents a highly cohesive class-level utility architecture. 
* **State Management**: Keeps calculations logs in memory via `self.history`.
* **Execution Flow**: Validates arguments synchronously prior to invoking Python core math dependencies to avoid stack crashes.
""",
            "setup": """### Setup Instructions

1. **Prerequisites**: Python 3.8+ installed.
2. **Installation**: Copy `calculator.py` into your working codebase directory.
3. **Running tests**:
   Create a test script `test_calc.py`:
   ```python
   from calculator import ScientificCalculator
   c = ScientificCalculator()
   assert c.add(2, 3) == 5
   print("Calculations run successfully!")
   ```
"""
        }
        
    elif is_auth:
        return {
            "functions": """### Function & Method Documentation

#### `constructor(secretKey, tokenExpiry = '1h')`
* **Description**: Sets up encryption parameters.
* **Arguments**:
  * `secretKey` (string): Secret phrase for signing JWT tokens.
  * `tokenExpiry` (string): Expiry time. Defaults to '1h'.

#### `hashPassword(password)`
* **Description**: Safely encrypts a user password.
* **Arguments**:
  * `password` (string): Unencrypted raw text.
* **Returns**: `Promise<string>` - Hashed password.

#### `loginUser(user, password)`
* **Description**: Validates credentials and generates signed token.
* **Arguments**:
  * `user` (Object): User details.
  * `password` (string): Input credentials.
* **Returns**: `Promise<string|null>` - Signed JWT token if successful, otherwise `null`.

#### `verifyToken(authHeader)`
* **Description**: Reads and decodes JWT credentials.
* **Arguments**:
  * `authHeader` (string): Authorization header.
* **Returns**: `Object|null` - Token details if valid, else `null`.
""",
            "api": """### API Documentation

#### Endpoint Overview: Security JWT Handler

* **Interface Type**: JavaScript Authentication Service
* **Key Components**: `bcryptjs` encryption, `jsonwebtoken` utility

#### Security Metrics:
* **Algorithm**: HMAC SHA256 (JWT Signature)
* **Salt Rounds**: 10 (Password Salting)
""",
            "readme": """# Token-Based Authentication Service

Secure user authentication library featuring bcrypt hashing, password matching, JWT signups, and bearer verification callbacks.

## Setup Requirements
* Node.js v16+
* `jsonwebtoken` and `bcryptjs` dependencies installed.
""",
            "architecture": """### Project Architecture Explanation

This module functions as a core Security Layer within Node/Express backend architectures.

```mermaid
sequenceDiagram
    Client->>AuthService: loginUser(credentials)
    AuthService->>Bcrypt: compare(password, hash)
    Bcrypt-->>AuthService: Matched (True/False)
    AuthService->>JWT: sign(payload)
    JWT-->>Client: JWT Bearer Token
```
""",
            "setup": """### Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install jsonwebtoken bcryptjs
   ```
2. **Integration Example**:
   ```javascript
   import { AuthService } from './authService.js';
   const auth = new AuthService(process.env.SECRET_KEY);
   ```
"""
        }
        
    elif is_upload:
        return {
            "functions": """### Function & Method Documentation

#### `handleFileUpload(MultipartFile file)`
* **Description**: REST API mapping handling file submissions.
* **Arguments**:
  * `file` (MultipartFile): Multipart form upload.
* **Returns**: `ResponseEntity<String>` - HTTP 200 on success, HTTP 400/500 on failures.
""",
            "api": """### API Documentation

#### POST `/api/v1/files/upload`
* **Content-Type**: `multipart/form-data`
* **Request Params**:
  * `file`: Binary file upload (Python, JS, Java files only).
* **Responses**:
  * `200 OK`: File uploaded successfully!
  * `400 Bad Request`: Empty file or unsupported extension.
  * `500 Internal Server Error`: Disk write issues.
""",
            "readme": "# Spring Boot Secure File Upload Controller\n\nA production-ready controller exposing endpoints to upload code files with type validation and server storage directories.",
            "architecture": "### Project Architecture Explanation\n\n```mermaid\ngraph LR\n    WebClient --> Controller[FileUploadController]\n    Controller --> Disk[(Uploads Directory)]\n```",
            "setup": "### Setup Instructions\n\n1. Requires Java 17 and Spring Boot Web Starter.\n2. Ensure directory write permissions are configured."
        }
        
    else:
        # Default Generic Documentation Response
        return {
            "functions": f"""### Code Functionality Report ({file_name})

#### Module Analysis
* Identified code file of size {len(code_content)} characters.
* Generated auto-parsed function summaries based on logic definitions.

#### General Findings
* Parsed global syntax successfully.
* Evaluated control flows and module bindings.
""",
            "api": f"""### API Interface Details

No explicit HTTP routes were detected. General library interface:
* **File Source**: `{file_name}`
* **Target Environment**: General Runtime Compiler
""",
            "readme": f"""# AutoDoc AI Auto-Parsed Module

Documentation automatically structured from raw code submission.

## Overview
This codebase contains specialized functional routines.
""",
            "architecture": """### General Architectural Layout

The code operates inside a self-contained runtime environment with standard procedural logic flows.
""",
            "setup": """### General Setup Guide

1. Ensure the compatible compiler/runtime is installed on the server.
2. Link this file as a imported library module.
"""
        }

def fetch_github_files(repo_url):
    """
    Parses a public GitHub repository URL, downloads the zip archive, and returns
    a concatenated string containing all Python, JavaScript, and Java files.
    """
    url_cleaned = repo_url.strip().rstrip('/')
    match = re.search(r'github\.com/([^/]+)/([^/]+)', url_cleaned)
    if not match:
        return ""
    
    owner = match.group(1)
    repo = match.group(2)
    
    # Try the main branch first
    zip_url = f"https://github.com/{owner}/{repo}/archive/refs/heads/main.zip"
    try:
        r = requests.get(zip_url, timeout=10)
        if r.status_code != 200:
            # Fall back to master branch if main branch is missing
            zip_url = f"https://github.com/{owner}/{repo}/archive/refs/heads/master.zip"
            r = requests.get(zip_url, timeout=10)
            if r.status_code != 200:
                return ""
                
        z = zipfile.ZipFile(io.BytesIO(r.content))
        code_files = []
        
        for name in z.namelist():
            if any(p in name for p in ['node_modules/', 'vendor/', '.git/', 'dist/', 'build/', 'assets/', 'static/']):
                continue
                
            if name.endswith(('.py', '.js', '.java')):
                try:
                    content = z.read(name).decode('utf-8')
                    clean_name = name.split('/')[-1]
                    code_files.append(
                        f"\n# =========================================\n"
                        f"# FILE: {clean_name}\n"
                        f"# =========================================\n"
                        f"{content}\n"
                    )
                except Exception:
                    continue
                    
        if code_files:
            return "\n".join(code_files)
    except Exception as e:
        print(f"Error fetching Github repository: {str(e)}")
    return ""

# Endpoints
@app.route("/generate-docs", methods=["POST"])
def generate_docs():
    data = request.json or {}
    code = data.get("code", "")
    repo_url = data.get("repo_url", "")
    api_key_override = request.headers.get("X-Gemini-Key") or data.get("api_key")
    
    if not code and not repo_url:
        return jsonify({"error": "Missing code content or repository URL"}), 400
        
    # If repo URL is provided but no code is input, attempt dynamic fetch
    if repo_url and not code:
        fetched_code = fetch_github_files(repo_url)
        if fetched_code:
            code = fetched_code
        else:
            # Fall back with clear warning
            from samples import PY_SAMPLE_CODE
            code = f"# Simulated Repository Fetch for {repo_url} (Download Failed or Private Repo)\n# Defaulting to Scientific Calculator sample logic...\n" + PY_SAMPLE_CODE

        
    # Check if Gemini is enabled and key is present (configured locally or sent from frontend)
    has_key = api_key_override or API_KEY
    if GEMINI_AVAILABLE and has_key:
        prompt = f"""
        You are an elite AI technical writer. Analyze the following source code and generate detailed documentation in five sections.
        Return your output formatted strictly in a JSON structure containing keys: "functions", "api", "readme", "architecture", "setup".
        Ensure all values are written as beautiful Markdown. Do not include a triple-backtick markdown layout wrapper outside the JSON, just the raw JSON text.
        
        Source Code:
        {code}
        
        Sections details:
        1. "functions": Complete, clean method signatures, parameters, arguments, return types, exception details.
        2. "api": Detailed API endpoints, methods, tables of inputs, integration examples.
        3. "readme": Beautiful README with description, feature list, and usage guides.
        4. "architecture": Modular diagram representation (Mermaid if applicable) and architectural flow explanation.
        5. "setup": Concise setup and installation step-by-step instructions.
        """
        
        res_text = generate_content_with_gemini(prompt, api_key_override)
        if res_text:
            try:
                # Clean code blocks in JSON from Gemini if it outputs markdown code blocks
                clean_json = res_text.strip()
                if clean_json.startswith("```json"):
                    clean_json = clean_json[7:]
                if clean_json.endswith("```"):
                    clean_json = clean_json[:-3]
                clean_json = clean_json.strip()
                
                # Import json safely to load
                import json
                parsed = json.loads(clean_json)
                
                # Add full documentation aggregate
                full_docs = f"# Documentation for Code\n\n{parsed.get('readme','')}\n\n{parsed.get('functions','')}\n\n{parsed.get('api','')}\n\n{parsed.get('architecture','')}\n\n{parsed.get('setup','')}"
                parsed["full_docs"] = full_docs
                parsed["is_mock"] = False
                return jsonify(parsed)
            except Exception as parse_err:
                print(f"JSON Parsing Error: {str(parse_err)}. Raw text was: {res_text[:500]}")
                # If parsing fails, fall back to parsing key sections from raw markdown or returning structured fallback
    
    # Fallback/Mock Response for high-fidelity offline execution
    mock_res = get_mock_documentation(code)
    mock_res["full_docs"] = f"# Documentation for Code (AI Simulated Demo)\n\n{mock_res['readme']}\n\n{mock_res['functions']}\n\n{mock_res['api']}\n\n{mock_res['architecture']}\n\n{mock_res['setup']}"
    mock_res["is_mock"] = True
    return jsonify(mock_res)

@app.route("/analyze-pr", methods=["POST"])
def analyze_pr():
    data = request.json or {}
    pr_diff = data.get("pr_diff", "")
    api_key_override = request.headers.get("X-Gemini-Key") or data.get("api_key")
    
    if not pr_diff:
        # Fall back to paymentService diff
        from samples import MOCK_PR_DIFF
        pr_diff = MOCK_PR_DIFF
        
    has_key = api_key_override or API_KEY
    if GEMINI_AVAILABLE and has_key:
        prompt = f"""
        You are an expert code reviewer and AI agent. Analyze the following Pull Request diff and:
        1. Write a summary of the PR changes.
        2. Detail security impact or architectural modifications.
        3. Generate updated method-level documentation incorporating these changes.
        
        Return your output formatted strictly in a JSON structure containing keys: "pr_summary", "change_analysis", "updated_docs".
        Ensure all values are written as beautiful Markdown. Do not include markdown code block syntax around the JSON itself.
        
        PR Diff:
        {pr_diff}
        """
        
        res_text = generate_content_with_gemini(prompt, api_key_override)
        if res_text:
            try:
                clean_json = res_text.strip()
                if clean_json.startswith("```json"):
                    clean_json = clean_json[7:]
                if clean_json.endswith("```"):
                    clean_json = clean_json[:-3]
                clean_json = clean_json.strip()
                
                import json
                parsed = json.loads(clean_json)
                parsed["is_mock"] = False
                return jsonify(parsed)
            except Exception as e:
                print(f"PR JSON parse fail: {str(e)}")
                
    # High-fidelity mock for demonstration purposes
    mock_res = {
        "pr_summary": """### Pull Request Summary: SECURE PAYMENTS GATEWAY IMPLEMENTATION

This PR replaces the outdated `paymentService.js` integrations with the new v2 Gateway, providing key stability and security enhancements:
* **Secure Endpoint Migration**: Shifted endpoints from `https://api.payments.com/v1/charge` to standard secure gate `https://api.gateway-payments.com/v2/charges`.
* **Idempotency Protection**: Added support for passing custom `Idempotency-Key` headers to prevent double-charging on network retries.
* **Input Validation**: Added checks ensuring the payment amount is strictly positive (> 0) before sending requests.
* **Additional Payload**: Mandatory `customerId` argument has been linked to route requests properly.
""",
        "change_analysis": """### Security & Code Analysis

* **Idempotency [CRITICAL SUCCESS]**: Adding custom headers reduces transaction risks due to API timeout retries. High security tier.
* **Validation Check**: Prevents mathematical boundary exploits (e.g. attempting to charge negative dollars).
* **Breaking Change**: The method signature has changed:
  * **Old**: `processPayment(amount, currency)`
  * **New**: `processPayment(amount, currency, customerId, idempotencyKey = null)`
  All services calling this function must be refactored to supply `customerId`.
""",
        "updated_docs": """### Updated Function Documentation

#### `processPayment(amount, currency, customerId, idempotencyKey = null)`
* **Description**: Processes secure transactions via the unified v2 Payment Gateway.
* **Arguments**:
  * `amount` (number): Price of products. Must be strictly greater than 0.
  * `currency` (string): Three-letter currency code (e.g. 'USD').
  * `customerId` (string): Unique identifier for the account user.
  * `idempotencyKey` (string, optional): Unique UUID string to prevent double charges on duplicate requests.
* **Throws**: `Error` if amount is 0 or negative.
* **Returns**: `Promise<Object>` - Payment processor server status payload.
""",
        "is_mock": True
    }
    return jsonify(mock_res)

@app.route("/deployment-summary", methods=["POST"])
def deployment_summary():
    data = request.json or {}
    logs = data.get("logs", "")
    api_key_override = request.headers.get("X-Gemini-Key") or data.get("api_key")
    
    if not logs:
        from samples import MOCK_DEPLOYMENT_LOG
        logs = MOCK_DEPLOYMENT_LOG
        
    has_key = api_key_override or API_KEY
    if GEMINI_AVAILABLE and has_key:
        prompt = f"""
        You are an Operations AI agent. Analyze the following deployment log output and:
        1. Summarize the major deployment activities.
        2. Extract the new release version.
        3. Draft clean developer release notes.
        4. Detect warnings or errors.
        
        Return your output formatted strictly in a JSON structure containing keys: "deployment_summary", "release_notes", "version", "status".
        Ensure all values are written as beautiful Markdown. Do not include markdown code block syntax around the JSON.
        """
        
        res_text = generate_content_with_gemini(prompt, api_key_override)
        if res_text:
            try:
                clean_json = res_text.strip()
                if clean_json.startswith("```json"):
                    clean_json = clean_json[7:]
                if clean_json.endswith("```"):
                    clean_json = clean_json[:-3]
                clean_json = clean_json.strip()
                
                import json
                parsed = json.loads(clean_json)
                parsed["is_mock"] = False
                return jsonify(parsed)
            except Exception as e:
                print(f"Deployment JSON parse fail: {str(e)}")
                
    # High-fidelity mock for demonstration
    mock_res = {
        "version": "v2.4.0",
        "status": "Warning",
        "deployment_summary": """### Deployment Summary - Version v2.4.0

* **Type**: Rolling release upgrade on Kubernetes cluster C-14.
* **Duration**: 46 seconds (Completed with zero downtime).
* **Database Updates**: Executed DB script `0042_add_indexing_to_repos_table.sql` successfully in 1.4 seconds.
* **Environment Checks**: Flagged a system warning about deprecated variables (`WEB_WORKERS`).
""",
        "release_notes": """### Developer Release Notes: AutoDoc Engine Service v2.4.0

This release introduces indexing optimizations for improved repository searching alongside updated container replicas.

#### What's New:
* **Database Schema (v1.21.0)**: Added critical indexations to the `repos` table for fast search query execution.
* **Kubernetes Orchestration**: Migrated active traffic seamlessly over to pod-autodoc-engine container blocks.

#### Deprecations & Notices:
* **WEB_WORKERS**: This environment configuration is now deprecated. Configure `DOCKER_REPLICA_COUNT` instead in your helm configurations going forward.
""",
        "is_mock": True
    }
    return jsonify(mock_res)

@app.route("/export-pdf", methods=["POST"])
def export_pdf():
    data = request.json or {}
    markdown_text = data.get("markdown", "")
    filename = data.get("filename", "autodoc_documentation.pdf")
    
    if not markdown_text:
        return jsonify({"error": "No markdown content provided"}), 400
        
    pdf_buffer = io.BytesIO()
    try:
        build_pdf_from_markdown(markdown_text, pdf_buffer)
        
        # Determine appropriate mimetype
        mimetype = "application/pdf" if REPORTLAB_AVAILABLE else "text/plain"
        if not REPORTLAB_AVAILABLE:
            filename = filename.replace(".pdf", ".txt")
            
        return send_file(
            pdf_buffer,
            as_attachment=True,
            download_name=filename,
            mimetype=mimetype
        )
    except Exception as e:
        return jsonify({"error": f"Failed to generate PDF: {str(e)}"}), 500

if __name__ == "__main__":
    app.run(port=5000, debug=True)
