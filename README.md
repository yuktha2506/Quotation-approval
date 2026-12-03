# Quotation-Drawing (Manufacturing Quotation System)

Upload drawing PDFs, optionally provide an Excel item list, select the required parts, and
download a consolidated quotation workbook.

The legacy single-drawing RM sheet interface has been removed. Its PDF/BOM parser remains as
a shared internal library for extracting drawing data. The quotation workflow reads files
locally in the browser; it does not send drawings to the server.

## Quotation workflows

- **PDF + Excel:** import an `.xlsx` or `.csv` list, confirm column mapping, match exact
  normalized drawing/part numbers, review conflicts, and select rows.
- **PDF only:** when no Excel list is supplied, BOM rows extracted from the drawings become a
  searchable, sortable, paginated selection list. Rows start selected; unselect anything you
  do not want included. Rows can be edited or removed.
- PDF files are hashed for duplicate detection and read sequentially. The original drawing files
  stay in the browser tab; row previews open the source PDF at the extracted page when available.
- Download the attached two-section RM working-sheet layout. Cost inputs are blank for an
  authorized user to fill in Excel; the workbook contains live calculation formulas. The
  matching layout can be printed or saved as PDF.
- `.xls` is not supported by the bundled reader; resave it as `.xlsx` or `.csv`.

This is a browser-only first implementation, not a secured multi-user upload service: there is
no server-side job queue, database, authentication, persistent file storage, OCR, or audit log.
Refreshing or closing the tab discards the batch and its selections. Do not publish this static
site for confidential or cross-customer document handling. Scanned drawings need OCR, which is
not installed; they are flagged for manual entry. A production deployment needs an authenticated
backend, per-user storage and job isolation before it can meet those requirements.

## Folder layout

```
D:\Quotation-Drawing
  index.html          the page
  css\app.css         styles
  js\core.js          PDF parsing, costing maths, Excel workbook builder
  js\app.js           retained legacy single-PDF interface code (not loaded by the page)
  js\bulk.js          PDF-only and PDF+Excel quotation workflows
  js\sample.js        retained legacy example data (not loaded by the page)
  vendor\             pdf.js and ExcelJS (bundled, no internet needed)
  web.config          IIS settings
  server.js           tiny local test server (not needed on IIS)
  package.json        lets you run  npm start
```

## Run on localhost

Open PowerShell and go to the folder:

```powershell
cd D:\Quotation-Drawing
```

Pick ONE of these:

```powershell
# A) Node.js (https://nodejs.org). No install step needed.
node server.js
#   or
npm start

# B) Python 3
py -m http.server 8080

# C) npx (downloads a server on first use)
npx http-server . -p 8080 -c-1
```

Then open  http://localhost:8080/  in Chrome or Edge.

To let other PCs on your network open it (Node option):

```powershell
$env:HOST = "0.0.0.0"; node server.js
```

Open the page through `http://`, not by double-clicking `index.html`, so the PDF reader works properly.

## Host on IIS

Run PowerShell **as Administrator**.

1. Turn on IIS (Windows 10/11):

```powershell
Enable-WindowsOptionalFeature -Online -All -FeatureName IIS-WebServerRole, IIS-WebServer, IIS-CommonHttpFeatures, IIS-StaticContent, IIS-DefaultDocument, IIS-HttpErrors, IIS-HttpCompressionStatic, IIS-RequestFiltering, IIS-ManagementConsole
```

   On Windows Server use:

```powershell
Install-WindowsFeature Web-Server, Web-Static-Content, Web-Default-Doc, Web-Http-Errors, Web-Stat-Compression, Web-Filtering, Web-Mgmt-Console
```

2. Let IIS read the folder:

```powershell
icacls "D:\Quotation-Drawing" /grant "IIS_IUSRS:(OI)(CI)RX" /T
```

3. Create the site on port 8080:

```powershell
Import-Module WebAdministration
New-Website -Name "Quotation-Drawing" -Port 8080 -PhysicalPath "D:\Quotation-Drawing" -ApplicationPool "DefaultAppPool"
Set-ItemProperty IIS:\AppPools\DefaultAppPool -Name managedRuntimeVersion -Value ""   # static site, no managed code
```

4. Open  http://localhost:8080/

If you prefer a sub-path of the existing Default Web Site instead of a new port:

```powershell
New-WebApplication -Name "Quotation-Drawing" -Site "Default Web Site" -PhysicalPath "D:\Quotation-Drawing" -ApplicationPool "DefaultAppPool"
```

then open  http://localhost/Quotation-Drawing/  (all file paths in the page are relative, so this works).

Allow other PCs through the Windows firewall (port 8080):

```powershell
New-NetFirewallRule -DisplayName "Quotation-Drawing 8080" -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow
```

### Putting it on the Internet

- Point a DNS name at the server and add a binding for it:
  `New-WebBinding -Name "Quotation-Drawing" -Protocol http -Port 80 -HostHeader "quote.yourcompany.com"`
  (remove or change the Default Web Site binding on port 80 if it conflicts).
- Add an HTTPS binding with a certificate in IIS Manager (Sites > Quotation-Drawing > Bindings > Add > https),
  then open port 443 in the firewall. A free certificate from Let's Encrypt via win-acme works well.
- There is no login on this page. If the site is public, restrict it with IIS Authentication,
  IP address restrictions, or put it behind your VPN.

## Updating

Replace the files in `D:\Quotation-Drawing`. The browser may keep old copies for up to an hour
(set in `web.config`), so press Ctrl+F5 after an update.

## Troubleshooting

| Symptom | Fix |
|---|---|
| HTTP 403.14 on IIS | The default document is missing. Check `index.html` is directly inside the site folder. |
| HTTP 500.19 on IIS | A feature used by `web.config` is not installed. Install IIS-StaticContent, IIS-DefaultDocument and IIS-RequestFiltering (step 1). |
| HTTP 401/403 on IIS | Run the `icacls` command in step 2. |
| Page loads but "PDF reader did not load" | `vendor\pdf.min.js` is missing or blocked. Check the `vendor` folder was copied. |
| "No readable text" message | The PDF is a scan. Export the drawing from CAD as a text PDF. |
| Excel file does not download | Allow downloads for the site in the browser. |
