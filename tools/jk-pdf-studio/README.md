# JK PDF Studio

Mobile-first PDF workspace for JayakumarTech Tools. PDF and image processing runs locally in the browser; files are not uploaded to a JK backend. Public CDN libraries and optional OCR language data require an internet connection.

## Tool coverage

The drawer contains 40 tools across five categories:

- **Organize (12):** Merge, Split, Extract Pages, Delete Pages, Reorder, Rotate, Split in Half, Split by Size / Range, Alternate & Mix, Insert Blank Page, Remove Annotations, Simple Repair / Rebuild PDF.
- **Print & View (10):** 2-Up Print, 4-Up Print, ID Card A4, Grayscale, Invert Colors, Crop Margins, Resize / Scale Pages, Booklet Fold, Deskew Scans, One-Tap Exam Portal Combo.
- **Convert (7):** PDF to Images, Images to PDF, PDF to Text, Camera Scan to PDF, Create PDF from Text, Extract Embedded Images, OCR Extract Text (English and Tamil).
- **Edit & Sign (8):** Sign PDF, Watermark, Page Numbers, Date Stamp, Flatten PDF, Header / Footer & Bates, Fillable Form Filler, Preset Stamp Library.
- **Privacy & Info (3):** PDF Metadata, Redact Sensitive Info, Compare Two PDFs.

## Image conversion notes

Images to PDF accepts multiple image files and creates a PDF in the browser. In the current Images to PDF panel, custom paper size and image reordering controls are not exposed. Camera Scan → PDF has its own captured-page list and ordering controls. ID Card A4 can use two image files without a PDF; PDF pages are an optional fallback when an image side is not supplied.

## Compatibility and safety notes

- Large images and PDFs are limited by available device memory; on mobile, process smaller batches where possible.
- HEIC/HEIF support depends on the browser. Convert unsupported photos to JPG or PNG first.
- OCR loads Tesseract.js on demand when OCR is started; English and Tamil language data may need to download.
- Redaction exports rasterized pages. Inspect every page and every redaction box before sharing; automatic pattern detection is only a helper and may miss sensitive text.
- PDF repair is best-effort. Encrypted or severely corrupted files may not be recoverable.
- Rebuilding, flattening, rasterizing, and some page-manipulation operations can remove interactive form functionality or searchable text. Keep an untouched original.
- PDF-to-images, OCR, and other advanced operations may use substantial memory and processing time on phones.

CDN scripts are loaded from public CDNs. MIT License.
