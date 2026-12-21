(()=> {
  const input = document.getElementById("files");
  const host = document.getElementById("pdf-preview");
  if (!input || !host) return;
  if (!window.pdfjsLib) {
    host.textContent = "PDF preview engine could not load. Check your internet connection and reload; PDF processing may still be available.";
    return;
  }

  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  let documentRef = null;
  let activePage = 1;
  let renderToken = 0;
  let activeRenderTask = null;

  host.innerHTML = `
    <div class="viewer-head">
      <div><strong>PDF Preview</strong><small id="viewer-meta">Select a PDF to preview its pages.</small></div>
      <div class="viewer-controls">
        <button type="button" id="viewer-prev" aria-label="Previous page" disabled>‹</button>
        <span id="viewer-page">— / —</span>
        <button type="button" id="viewer-next" aria-label="Next page" disabled>›</button>
      </div>
    </div>
    <div class="viewer-layout">
      <aside id="viewer-thumbs" class="viewer-thumbs" aria-label="PDF page thumbnails"></aside>
      <div class="viewer-stage"><canvas id="viewer-canvas"></canvas><p id="viewer-empty">Choose a PDF file to see a page preview.</p></div>
    </div>`;

  const $ = id => document.getElementById(id);
  const canvas = $("viewer-canvas");
  const context = canvas.getContext("2d");
  const thumbs = $("viewer-thumbs");
  const layout = host.querySelector(".viewer-layout");
  function setEmptyState(empty) {
    layout.classList.toggle("is-empty", empty);
    canvas.hidden = empty;
  }
  setEmptyState(true);
  const status = $("viewer-meta");

  function setPageControls() {
    $("viewer-page").textContent = documentRef ? activePage + " / " + documentRef.numPages : "— / —";
    $("viewer-prev").disabled = !documentRef || activePage <= 1;
    $("viewer-next").disabled = !documentRef || activePage >= documentRef.numPages;
  }

  async function renderPage(pageNumber) {
    if (!documentRef) return;
    const token = ++renderToken;
    activePage = Math.min(Math.max(1, pageNumber), documentRef.numPages);
    setPageControls();
    if (activeRenderTask) {
      activeRenderTask.cancel();
      activeRenderTask = null;
    }
    const page = await documentRef.getPage(activePage);
    if (token !== renderToken) return;
    const base = page.getViewport({scale: 1});
    const maxWidth = Math.max(260, $("viewer-canvas").parentElement.clientWidth - 32);
    const scale = Math.min(1.8, maxWidth / base.width);
    const viewport = page.getViewport({scale});
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewport.width * ratio);
    canvas.height = Math.floor(viewport.height * ratio);
    canvas.style.width = viewport.width + "px";
    canvas.style.height = viewport.height + "px";
    const renderTask = page.render({canvasContext: context, viewport, transform: ratio === 1 ? null : [ratio,0,0,ratio,0,0]});
    activeRenderTask = renderTask;
    try {
      await renderTask.promise;
    } catch (error) {
      if (error && error.name === "RenderingCancelledException") return;
      throw error;
    } finally {
      if (activeRenderTask === renderTask) activeRenderTask = null;
    }
    if (token !== renderToken) return;
    $("viewer-empty").hidden = true;
    setEmptyState(false);
    thumbs.querySelectorAll(".page-thumb").forEach((button, index) => {
      button.classList.toggle("selected", index + 1 === activePage);
      button.setAttribute("aria-current", index + 1 === activePage ? "page" : "false");
    });
  }

  async function makeThumbnails() {
    const sourceDocument = documentRef;
    thumbs.replaceChildren();
    const count = Math.min(sourceDocument.numPages, 100);
    for (let number = 1; number <= count; number++) {
      if (documentRef !== sourceDocument) return;
      const page = await sourceDocument.getPage(number);
      if (documentRef !== sourceDocument) return;
      const viewport = page.getViewport({scale: 0.19});
      const thumb = document.createElement("canvas");
      thumb.width = Math.ceil(viewport.width);
      thumb.height = Math.ceil(viewport.height);
      await page.render({canvasContext: thumb.getContext("2d"), viewport}).promise;
      if (documentRef !== sourceDocument) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "page-thumb";
      button.setAttribute("aria-label", "Open page " + number);
      const label = document.createElement("span");
      label.textContent = String(number);
      button.append(thumb, label);
      button.addEventListener("click", () => renderPage(number).catch(showError));
      thumbs.append(button);
    }
    if (documentRef.numPages > count) {
      const note = document.createElement("p");
      note.className = "viewer-note";
      note.textContent = "Showing first 100 of " + documentRef.numPages + " pages. Use page navigation for the rest.";
      thumbs.append(note);
    }
  }

  function showError(error) {
    status.textContent = "Preview unavailable: " + (error && error.message ? error.message : "Unable to read this PDF.");
    $("viewer-empty").hidden = false;
    setEmptyState(true);
    $("viewer-empty").textContent = "This PDF could not be previewed. You can still try the available PDF tools.";
  }

  input.addEventListener("change", async () => {
    const selectionToken = ++renderToken;
    if (activeRenderTask) { activeRenderTask.cancel(); activeRenderTask = null; }
    const previousDocument = documentRef;
    documentRef = null;
    if (previousDocument) previousDocument.destroy().catch(() => {});
    const file = Array.from(input.files || []).find(item =>
      item.type === "application/pdf" || item.name.toLowerCase().endsWith(".pdf")
    );
    thumbs.replaceChildren();
    canvas.width = 0;
    canvas.height = 0;
    setEmptyState(true);
    $("viewer-empty").hidden = false;
    $("viewer-empty").textContent = "Loading PDF preview…";
    setPageControls();
    if (!file) {
      status.textContent = "Select a PDF to preview its pages.";
      $("viewer-empty").textContent = "Image files are supported by Images to PDF, but only PDF files can be previewed here.";
      return;
    }
    status.textContent = "Loading " + file.name + "…";
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (selectionToken !== renderToken) return;
      const task = pdfjsLib.getDocument({data: bytes});
      const loadedDocument = await task.promise;
      if (selectionToken !== renderToken) { loadedDocument.destroy().catch(() => {}); return; }
      documentRef = loadedDocument;
      activePage = 1;
      status.textContent = file.name + " · " + documentRef.numPages + " pages";
      await renderPage(1);
      await makeThumbnails();
    } catch (error) {
      documentRef = null;
      showError(error);
    }
  });

  document.addEventListener("jk-pdf-tool-change", event => {
    renderToken++;
    if (activeRenderTask) { activeRenderTask.cancel(); activeRenderTask = null; }
    if (documentRef) documentRef.destroy().catch(() => {});
    documentRef = null;
    thumbs.replaceChildren();
    canvas.width = 0;
    canvas.height = 0;
    setEmptyState(true);
    $("viewer-empty").hidden = false;
    $("viewer-empty").textContent = event.detail && event.detail.tool === "images"
      ? "Image to PDF mode — PDF preview is hidden."
      : "Choose a PDF file to see a page preview.";
    status.textContent = "Select a PDF to preview its pages.";
    setPageControls();
  });
  $("viewer-prev").addEventListener("click", () => renderPage(activePage - 1).catch(showError));
  $("viewer-next").addEventListener("click", () => renderPage(activePage + 1).catch(showError));
  window.addEventListener("resize", () => {
    if (documentRef) renderPage(activePage).catch(showError);
  });
  setPageControls();
})();