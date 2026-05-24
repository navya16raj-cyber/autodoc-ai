# AutoDoc AI Mock Data and Test Samples

PY_SAMPLE_CODE = """# calculator.py
import math

class ScientificCalculator:
    \"\"\"
    A powerful calculator class providing basic and advanced scientific mathematical operations.
    Supports addition, subtraction, multiplication, division, powers, roots, and trigonometry.
    \"\"\"
    
    def __init__(self, precision: int = 4):
        \"\"\"
        Initialize the calculator with custom decimal precision.
        :param precision: Number of decimal places to round results. Default is 4.
        \"\"\"
        self.precision = precision
        self.history = []

    def _log_operation(self, op: str, args: tuple, result: float):
        \"\"\"Internal method to keep track of operations history.\"\"\"
        log_entry = f"{op}{args} = {result}"
        self.history.append(log_entry)

    def add(self, a: float, b: float) -> float:
        \"\"\"
        Returns the sum of two numbers.
        :param a: The first numeric value
        :param b: The second numeric value
        :return: Rounded sum
        \"\"\"
        res = round(a + b, self.precision)
        self._log_operation("add", (a, b), res)
        return res

    def divide(self, a: float, b: float) -> float:
        \"\"\"
        Divides the first number by the second number.
        Raises ValueError if the denominator is zero.
        :param a: Numerator
        :param b: Denominator
        :return: Quotient rounded to precision
        \"\"\"
        if b == 0:
            raise ValueError("Division by zero is not allowed.")
        res = round(a / b, self.precision)
        self._log_operation("divide", (a, b), res)
        return res

    def calculate_circle_area(self, radius: float) -> float:
        \"\"\"
        Calculates the area of a circle given its radius.
        :param radius: Positive float representing circle radius
        :return: Calculated area rounded to precision
        \"\"\"
        if radius < 0:
            raise ValueError("Radius cannot be negative.")
        res = round(math.pi * (radius ** 2), self.precision)
        self._log_operation("circle_area", (radius,), res)
        return res
"""

JS_SAMPLE_CODE = """// authService.js
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

/**
 * Authentication service class handling user logins, registration, 
 * token generation, and credential encryption.
 */
export class AuthService {
  constructor(secretKey, tokenExpiry = '1h') {
    this.secretKey = secretKey;
    this.tokenExpiry = tokenExpiry;
  }

  /**
   * Hashes a plain text password using bcrypt.
   * @param {string} password - Raw user password.
   * @returns {Promise<string>} Enrypted password hash.
   */
  async hashPassword(password) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  /**
   * Verifies password matches the database hash and signs a custom JWT.
   * @param {Object} user - User object containing passwordHash and id.
   * @param {string} password - Input credentials password.
   * @returns {Promise<string|null>} Signed JWT token or null if password fails.
   */
  async loginUser(user, password) {
    const isMatched = await bcrypt.compare(password, user.passwordHash);
    if (!isMatched) {
      return null;
    }
    
    // Sign payload
    return jwt.sign(
      { userId: user.id, email: user.email, role: user.role || 'user' },
      this.secretKey,
      { expiresIn: this.tokenExpiry }
    );
  }

  /**
   * Verifies authorization headers and extracts JWT payload.
   * @param {string} authHeader - Raw Authorization header (e.g. "Bearer <token>").
   * @returns {Object|null} Decoded token payload, or null if invalid or expired.
   */
  verifyToken(authHeader) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    const token = authHeader.split(' ')[1];
    try {
      return jwt.verify(token, this.secretKey);
    } catch (err) {
      return null; // Expired or tampered token
    }
  }
}
"""

JAVA_SAMPLE_CODE = """// FileUploadController.java
package com.autodoc.api.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.*;

/**
 * REST Controller responsible for secure multipart file uploads
 * and directory storage management in the AutoDoc platform.
 */
@RestController
@RequestMapping("/api/v1/files")
public class FileUploadController {

    private final Path rootLocation = Paths.get("uploads-dir");

    /**
     * Handles file upload request, verifies extension, and stores on disk.
     * @param file MultiPart payload containing user code.
     * @return ResponseEntity with operation status message.
     */
    @PostMapping("/upload")
    public ResponseEntity<String> handleFileUpload(@RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("Uploaded file is empty.");
            }
            
            String filename = file.getOriginalFilename();
            if (filename == null || (!filename.endsWith(".py") && !filename.endsWith(".js") && !filename.endsWith(".java"))) {
                return ResponseEntity.badRequest().body("Unsupported file type. Upload Python, JS, or Java files.");
            }

            Files.createDirectories(rootLocation);
            Files.copy(file.getInputStream(), this.rootLocation.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
            
            return ResponseEntity.ok("File " + filename + " uploaded successfully!");
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body("Storage write error: " + e.getMessage());
        }
    }
}
"""

MOCK_PR_DIFF = """diff --git a/src/services/paymentService.js b/src/services/paymentService.js
index b82739a..42a8b9f 100644
--- a/src/services/paymentService.js
+++ b/src/services/paymentService.js
@@ -10,12 +10,24 @@ export class PaymentService {
     this.apiKey = apiKey;
   }
 
-  async processPayment(amount, currency) {
-    // Old payment endpoint without stripe webhook verification
-    const response = await fetch('https://api.payments.com/v1/charge', {
+  /**
+   * Process customer charges securely via the unified Gateway.
+   * Now includes idempotency keys and error handling callbacks.
+   */
+  async processPayment(amount, currency, customerId, idempotencyKey = null) {
+    if (amount <= 0) {
+      throw new Error("Payment amount must be greater than zero.");
+    }
+    
+    const headers = {
+      'Content-Type': 'application/json',
+      'Authorization': `Bearer ${this.apiKey}`
+    };
+    if (idempotencyKey) {
+      headers['Idempotency-Key'] = idempotencyKey;
+    }
+
+    const response = await fetch('https://api.gateway-payments.com/v2/charges', {
       method: 'POST',
-      headers: { 'Authorization': `Bearer ${this.apiKey}` },
-      body: JSON.stringify({ amount, currency })
+      headers,
+      body: JSON.stringify({ amount, currency, customer_id: customerId })
     });
     return response.json();
   }
"""

MOCK_DEPLOYMENT_LOG = """[2026-05-24 08:12:45] INFO: Starting release deployment: autodoc-engine v2.4.0
[2026-05-24 08:12:48] DEBUG: Loading environment configurations (production cluster C-14)
[2026-05-24 08:12:51] INFO: DB_MIGRATION: Running database migration scripts...
[2026-05-24 08:12:53] INFO: DB_MIGRATION: Applied 0042_add_indexing_to_repos_table.sql (Duration: 1.4s)
[2026-05-24 08:12:55] INFO: DB_MIGRATION: Migration successful. Schema updated to v1.21.0
[2026-05-24 08:12:56] WARN: Deprecated environment variable detected: WEB_WORKERS. Replaced by DOCKER_REPLICA_COUNT.
[2026-05-24 08:12:58] INFO: Building container images from Dockerfile.prod
[2026-05-24 08:13:10] INFO: Container image built successfully: autodoc-engine-service:sha256-4b82d3f
[2026-05-24 08:13:12] INFO: Uploading image to private registry: gcr.io/autodoc-prod/engine:v2.4.0
[2026-05-24 08:13:22] INFO: Scheduling rolling update across Kubernetes pods...
[2026-05-24 08:13:24] INFO: Pod pod-autodoc-engine-87cfd492-xx1a scale-down initiated.
[2026-05-24 08:13:26] INFO: New pod pod-autodoc-engine-99fe5421-yy2b spawned and reporting healthy state.
[2026-05-24 08:13:30] INFO: Route traffic switched. All checks passed.
[2026-05-24 08:13:31] SUCCESS: Deployment completed in 46 seconds. Zero downtime achieved.
"""
