# JK PDF Studio

Mobile-first browser PDF tools for JayakumarTech Tools. PDF files and images are processed locally in the browser; there is no JK server upload.

## Implemented in this release
Merge, split (one page per output), extract, delete, rotate, reorder, watermark, page numbers, metadata viewer, and advanced Images to PDF. Image conversion supports multiple selections from Gallery/Photos or the device Files picker, drag-and-drop file import, image thumbnails, reorder controls (drag or up/down), individual removal, and batch PDF creation. Image PDF options include A4/Letter/original image page size, automatic/portrait/landscape orientation, contain/cover fit, margins, image quality, page background, and page numbering.

Images are normalized to JPEG during PDF creation for broad PDF compatibility. Very large images are downscaled to a maximum 5000-pixel edge to reduce mobile memory pressure. The tool allows up to 100 images, each up to 25 MB; practical limits still depend on available device memory. HEIC/HEIF decoding depends on browser support; if a photo cannot be opened, convert it to JPG or PNG first.

## Not included yet
PDF-to-images export, password protection/encryption, and password unlocking. This tool does not crack passwords. Re-save is best-effort and is not guaranteed to compress.

CDN scripts are loaded from public CDNs. MIT License.
