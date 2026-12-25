# Security Policy

## 🛡️ Overview & Commitment
**Cursor Animator Studio** aims to protect user data and reduce security risk through client-side processing, least-privilege CI, dependency updates, and responsible disclosure. No software or review can guarantee the absence of all vulnerabilities.

Project Maintainer & Lead Developer: **Anshu Kashyap**  
Live Web Application: [https://anshu-kashyap-cmd.github.io/cursor-animator-studio/](https://anshu-kashyap-cmd.github.io/cursor-animator-studio/)  
Official Website & Portal: [anshukashyapdev.blogspot.com](https://anshukashyapdev.blogspot.com)  
Code Signing & Security Policy: [https://anshukashyapdev.blogspot.com/p/code-signing-policy.html](https://anshukashyapdev.blogspot.com/p/code-signing-policy.html)  

---

## 🔒 Security Architecture Highlights

1. **100% Client-Side In-Memory Media Execution**:
   - All image processing, video-to-frame extraction, chroma key calculations, color quantization, and `.ANI` / `.CUR` binary compilation run strictly within your browser's local sandbox memory (`OffscreenCanvas`, `HTML5 Canvas`, and Web Workers).
   - Video files and raw cursor assets are never uploaded to any third-party remote processing server.

2. **Secure Google Authentication (Firebase Auth)**:
   - Users authenticate securely using Google Sign-In (OAuth 2.0).
   - Authentication tokens, session lifetimes, and account verification are managed by Google Identity Services and Firebase Auth SDK.
   - We never request, process, or store user passwords. Firestore database security rules enforce user-level data isolation, ensuring users only read and write their own cursor projects.

3. **Isolated Local & Cloud Storage**:
   - In addition to real-time Google Firestore synchronization, user projects and export histories are cached locally using origin-isolated browser `IndexedDB`.
   - Data stored in this manner is private to your local browser profile and inaccessible to other domains or external applications.

4. **Binary & File Buffer Sanitization**:
   - Custom RIFF/ACON, BMP, and ICO parsers rigorously validate byte offsets, chunk lengths, and dimensions to prevent buffer overflows, infinite parsing loops, or malformed data attacks when handling external `.ani` or `.cur` files.

---

## 🔐 Release & CI Security

- Windows release dependencies are installed with `npm ci` from the committed lockfile; Electron and electron-builder versions are pinned.
- Build jobs use read-only repository permissions and disable checkout credential persistence. Release publishing and GitHub Pages deployment receive write permissions only in their dedicated jobs.
- GitHub Actions supplies the short-lived `GITHUB_TOKEN` required by those jobs. No personal access token or credential is stored in source code or project documentation. Never paste access tokens, signing keys, or passwords into Google AI Studio prompts, issue comments, or repository files.
- The v1.1.5 local npm audit reported zero vulnerabilities on 2026-12-22; re-run `npm audit` after dependency changes. GitHub separately reported an aggregate of 21 Dependabot alerts; their details could not be retrieved with the available token, so they have not been individually verified here.
- Check each release's signing status. Verify release checksums and publisher information; checksums help detect file changes but do not prove publisher identity.

---

## 📋 Supported Versions

| Version | Supported | Security Notes |
| :--- | :---: | :--- |
| `1.1.7` (Current) | ✅ Yes | Current release target; Web Dev CSS/JS/HTML export, full-message support, official URL migration (`anshukashyapdev.blogspot.com`). |
| `1.1.6` (Published) | ✅ Yes | Previous published Windows release; see the [release page](https://github.com/Anshu-Kashyap-cmd/cursor-animator-studio/releases/tag/v1.1.6). |
| `1.1.5` (Published) | ⚠️ Archive only | Older published Windows release; see the [release page](https://github.com/Anshu-Kashyap-cmd/cursor-animator-studio/releases/tag/v1.1.5). |
| Earlier releases | ⚠️ Archive only | Available for compatibility, but may not contain the latest security updates. |

---

## 🚨 Reporting a Vulnerability

We deeply appreciate the security research community and users who identify and responsibly disclose potential vulnerabilities.

If you discover a security vulnerability, issue, or malformed buffer handling edge-case, please adhere to responsible disclosure:

1. **Initial Contact**:
   - Send details via GitHub Security Advisory (Private Vulnerability Reporting on the repository), or
   - Contact through the official support portal: [https://anshukashyapdev.blogspot.com/p/support.html](https://anshukashyapdev.blogspot.com/p/support.html).
2. **What to Include in Your Report**:
   - Description of the vulnerability and affected component.
   - Detailed step-by-step reproduction instructions or a minimal test payload (e.g., sample corrupt file).
   - Potential impact on the user (e.g., browser tab crash, memory exhaustion).
3. **Response Timeline**:
   - **Acknowledgment**: Within 48 hours.
   - **Assessment & Triage**: Within 3 to 5 business days.
   - **Remediation & Patch Release**: High-severity issues are addressed promptly via hotfix commit.

Please do not open public GitHub issues for critical zero-day vulnerabilities prior to our review and remediation.

---

## 🛡️ Best Practices for Users
- Always keep your web browser (Chrome, Edge, Firefox, Brave) updated to the latest stable release for modern WebAssembly and Canvas security features.
- Download or clone **Cursor Animator Studio** only from the official GitHub repository and verified website: [anshukashyapdev.blogspot.com](https://anshukashyapdev.blogspot.com).
