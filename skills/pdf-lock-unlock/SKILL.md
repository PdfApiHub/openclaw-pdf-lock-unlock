---
name: pdf-lock-unlock
description: "Lock and unlock PDF documents. Add AES-256/AES-128/RC4 password protection with granular permissions, unlock encrypted PDFs with multiple decryption engines, and inspect encryption status. Powered by PDFAPIHub."
---

# PDF Lock & Unlock

Lock PDFs with password protection and granular permissions, unlock encrypted PDFs, and inspect encryption status — all via the PDFAPIHub API.

## Tools

| Tool | Description |
|------|-------------|
| `lock_pdf` | Add password protection with encryption and granular permissions |
| `unlock_pdf` | Remove password protection from encrypted PDFs |
| `pdf_info` | Check encryption status, page count, and metadata |

## Setup

Get your **free API key** at [https://pdfapihub.com](https://pdfapihub.com).

Configure in `~/.openclaw/openclaw.json`:

```json
{
  "plugins": {
    "entries": {
      "pdf-lock-unlock": {
        "enabled": true,
        "env": {
          "PDFAPIHUB_API_KEY": "your-api-key-here"
        }
      }
    }
  }
}
```

Or set the environment variable in config: `"env": { "PDFAPIHUB_API_KEY": "your-key" }`

**Privacy note:** Files you process are uploaded to PDFAPIHub's cloud service. Files are auto-deleted after 30 days.

## Usage Examples

**Lock a PDF:**
> Lock this PDF with password "secret123": https://pdfapihub.com/sample.pdf

**Lock with permissions:**
> Lock this PDF — allow printing but deny copying and modifying

**Unlock a PDF:**
> Unlock this encrypted PDF with password "mypass": https://pdfapihub.com/sampleprotected.pdf

**Check encryption:**
> Is this PDF encrypted?

**Re-encrypt:**
> Unlock this PDF with the old password and re-encrypt with a new one

## Documentation

Full API docs: [https://pdfapihub.com/docs](https://pdfapihub.com/docs)
