# PowerShell helper: Generate a local self-signed Windows code-signing certificate (.pfx)
# NOTE: Self-signed certificates are for local testing only.
# For zero Windows SmartScreen warnings for public users, purchase an OV/EV Code Signing
# Certificate from a trusted CA (DigiCert, Sectigo, SSL.com, or Azure Trusted Signing)
# and store it in GitHub Secrets as WIN_CSC_LINK (base64 .pfx) and WIN_CSC_KEY_PASSWORD.

param(
  [string]$Publisher = "CN=Anshu Kashyap, O=Cursor Animator Studio, C=IN",
  [string]$OutFile = ".\cursor-animator-dev-cert.pfx",
  [string]$Password = ""
)

if ([string]::IsNullOrWhiteSpace($Password)) {
  $secure = Read-Host "Enter a strong password to protect the .pfx certificate" -AsSecureString
} else {
  $secure = ConvertTo-SecureString -String $Password -Force -AsPlainText
}

$cert = New-SelfSignedCertificate `
  -Type CodeSigningCert `
  -Subject $Publisher `
  -CertStoreLocation "Cert:\CurrentUser\My" `
  -NotAfter (Get-Date).AddYears(2)

Export-PfxCertificate -Cert $cert -FilePath $OutFile -Password $secure | Out-Null

Write-Host ""
Write-Host "Certificate exported to: $OutFile" -ForegroundColor Green
Write-Host "To sign inside GitHub Actions, base64-encode this .pfx and save to Secrets:"
Write-Host "  WIN_CSC_LINK          = [base64 contents of $OutFile]"
Write-Host "  WIN_CSC_KEY_PASSWORD  = [your password]"
Write-Host "Keep the .pfx file and password private. Never commit them to GitHub!" -ForegroundColor Yellow
