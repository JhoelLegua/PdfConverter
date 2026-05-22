/* ─── main.js ─────────────────────────────────────────────────
   PDF to Word Converter — Frontend Logic
   Author: Jhoel Mauricio Legua Villegas Developer AI
──────────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {

    /* ── Element refs ── */
    const uploadArea       = document.getElementById('uploadArea');
    const fileInput        = document.getElementById('fileInput');
    const fileList         = document.getElementById('fileList');
    const fileCountBadge   = document.getElementById('fileCountBadge');
    const errorMsg         = document.getElementById('errorMsg');
    const submitBtn        = document.getElementById('submitBtn');
    const btnLabel         = document.getElementById('btnLabel');
    const form             = document.getElementById('convertForm');
    const progressWrap     = document.getElementById('progressWrap');
    const progressBar      = document.getElementById('progressBar');
    const progressPct      = document.getElementById('progressPct');
    const progressLabel    = document.getElementById('progressLabel');
    const progressHint     = document.getElementById('progressHint');

    /* ── State ── */
    let selectedFiles = [];
    const MAX_FILES   = 10;
    let progressTimer = null;

    /* ═══════════════════════════════════════════════════════════
       DRAG & DROP
    ═══════════════════════════════════════════════════════════ */
    const preventDefaults = (e) => { e.preventDefault(); e.stopPropagation(); };
    ['dragenter','dragover','dragleave','drop'].forEach(ev => {
        uploadArea.addEventListener(ev, preventDefaults);
        document.body.addEventListener(ev, preventDefaults);
    });
    ['dragenter','dragover'].forEach(ev =>
        uploadArea.addEventListener(ev, () => uploadArea.classList.add('dragover')));
    ['dragleave','drop'].forEach(ev =>
        uploadArea.addEventListener(ev, () => uploadArea.classList.remove('dragover')));

    uploadArea.addEventListener('drop', (e) => addFiles(e.dataTransfer.files));
    fileInput.addEventListener('change', function () { addFiles(this.files); });

    /* Also support keyboard Enter/Space on upload zone */
    uploadArea.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') fileInput.click();
    });

    /* ═══════════════════════════════════════════════════════════
       FILE HANDLING
    ═══════════════════════════════════════════════════════════ */
    function addFiles(rawFiles) {
        setError('');
        const pdfs = Array.from(rawFiles).filter(f => f.type === 'application/pdf');

        if (pdfs.length !== rawFiles.length) {
            setError('Solo se permiten archivos PDF.');
        }

        let added = 0;
        for (const file of pdfs) {
            const isDuplicate = selectedFiles.some(f => f.name === file.name && f.size === file.size);
            if (isDuplicate) continue;
            if (selectedFiles.length >= MAX_FILES) {
                setError(`Límite alcanzado: máximo ${MAX_FILES} archivos.`);
                break;
            }
            selectedFiles.push(file);
            added++;
        }

        if (added > 0) renderFileList();
        updateControls();
    }

    function removeFile(index) {
        selectedFiles.splice(index, 1);
        setError('');
        renderFileList();
        updateControls();
    }

    /* ═══════════════════════════════════════════════════════════
       RENDER
    ═══════════════════════════════════════════════════════════ */
    function renderFileList() {
        fileList.innerHTML = '';
        selectedFiles.forEach((file, i) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <i class="fa-solid fa-file-pdf file-icon"></i>
                <span class="file-name-text" title="${escHtml(file.name)}">${escHtml(file.name)}</span>
                <span class="file-size-text">${formatBytes(file.size)}</span>
                <button type="button" class="remove-btn" aria-label="Eliminar ${escHtml(file.name)}" data-idx="${i}">
                    <i class="fa-solid fa-xmark"></i>
                </button>`;
            fileList.appendChild(li);
        });

        /* Bind remove buttons */
        fileList.querySelectorAll('.remove-btn').forEach(btn =>
            btn.addEventListener('click', () => removeFile(parseInt(btn.dataset.idx, 10)))
        );
    }

    function updateControls() {
        const n = selectedFiles.length;
        fileCountBadge.textContent = `${n} / ${MAX_FILES}`;
        submitBtn.disabled = n === 0;

        const mode = document.getElementById('conversion_mode').value;
        if (n === 0) {
            btnLabel.textContent = 'Convertir ahora';
        } else if (mode === 'individual') {
            btnLabel.textContent = n === 1 ? 'Convertir 1 archivo' : `Convertir ${n} archivos (ZIP)`;
        } else {
            btnLabel.textContent = `Combinar ${n} PDF${n > 1 ? 's' : ''} en Word`;
        }
    }

    document.getElementById('conversion_mode').addEventListener('change', updateControls);

    /* ═══════════════════════════════════════════════════════════
       PROGRESS BAR
    ═══════════════════════════════════════════════════════════ */
    function startProgress(label = 'Procesando…') {
        progressLabel.textContent = label;
        progressHint.textContent  = 'Esto puede tardar dependiendo del tamaño de los archivos.';
        progressPct.textContent   = '0%';
        progressBar.style.width   = '0%';
        progressWrap.classList.add('visible');
        progressWrap.removeAttribute('aria-hidden');

        let pct = 0;
        const totalFiles = selectedFiles.length;

        /* Simulate realistic progress: fast early, slow near end */
        progressTimer = setInterval(() => {
            const remaining = 92 - pct;
            const increment = Math.max(0.3, remaining * 0.04 * (1 + Math.random()));
            pct = Math.min(92, pct + increment);
            setProgress(pct);
        }, 250);
    }

    function finishProgress() {
        clearInterval(progressTimer);
        setProgress(100);
        progressLabel.textContent = '¡Conversión completada!';
        progressHint.textContent  = 'Tu archivo está listo para descargar.';
        progressPct.textContent   = '100%';
        setTimeout(hideProgress, 2200);
    }

    function failProgress(msg) {
        clearInterval(progressTimer);
        progressBar.style.background = 'var(--danger)';
        progressLabel.textContent     = 'Error en la conversión';
        progressHint.textContent      = msg;
        progressPct.textContent       = '—';
        setTimeout(hideProgress, 3500);
    }

    function hideProgress() {
        progressWrap.classList.remove('visible');
        progressWrap.setAttribute('aria-hidden', 'true');
        progressBar.style.background = '';
        progressBar.style.width      = '0%';
    }

    function setProgress(pct) {
        const rounded = Math.round(pct);
        progressBar.style.width   = pct + '%';
        progressPct.textContent   = rounded + '%';
    }

    /* ═══════════════════════════════════════════════════════════
       FORM SUBMIT
    ═══════════════════════════════════════════════════════════ */
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (selectedFiles.length === 0) { setError('Selecciona al menos un archivo PDF.'); return; }

        const mode       = document.getElementById('conversion_mode').value;
        const outputName = document.getElementById('output_name').value.trim();

        const formData = new FormData();
        selectedFiles.forEach(f => formData.append('pdf_files', f));
        formData.append('conversion_mode', mode);
        formData.append('word_compatibility', document.getElementById('word_compatibility').value);
        if (outputName) formData.append('output_name', outputName);

        setError('');
        submitBtn.disabled = true;
        startProgress(mode === 'merge' ? 'Combinando y convirtiendo…' : 'Convirtiendo documentos…');

        try {
            const response = await fetch('/convert', { method: 'POST', body: formData });

            if (!response.ok) {
                let errMsg = 'Error en el servidor.';
                try { const j = await response.json(); errMsg = j.error || errMsg; } catch {}
                throw new Error(errMsg);
            }

            /* Trigger download */
            const blob        = await response.blob();
            const dlUrl       = URL.createObjectURL(blob);
            const anchor      = document.createElement('a');
            anchor.href       = dlUrl;
            anchor.download   = extractFilename(response, outputName, mode, selectedFiles);
            anchor.style.display = 'none';
            document.body.appendChild(anchor);
            anchor.click();
            URL.revokeObjectURL(dlUrl);
            anchor.remove();

            finishProgress();

            /* Reset form state */
            selectedFiles = [];
            renderFileList();
            updateControls();
            document.getElementById('output_name').value = '';
            fileInput.value = '';

        } catch (err) {
            console.error('[ConvertPDF]', err);
            failProgress(err.message);
            setError(err.message);
        } finally {
            submitBtn.disabled = selectedFiles.length === 0;
        }
    });

    /* ═══════════════════════════════════════════════════════════
       HELPERS
    ═══════════════════════════════════════════════════════════ */
    function extractFilename(response, customName, mode, files) {
        /* Try Content-Disposition first */
        const cd = response.headers.get('Content-Disposition') || '';
        const match = cd.match(/filename\*?=['"]?([^'";]+)['"]?/i);
        if (match && match[1]) return decodeURIComponent(match[1]);

        /* Fallback: build name */
        if (customName) {
            return mode === 'individual' && files.length > 1
                ? customName + '.zip'
                : customName + '.docx';
        }
        if (files.length === 1) {
            return files[0].name.replace(/\.pdf$/i, '') + '.docx';
        }
        return mode === 'merge' ? 'documento_combinado.docx' : 'archivos_convertidos.zip';
    }

    function setError(msg) {
        errorMsg.textContent = msg ? '⚠ ' + msg : '';
    }

    function escHtml(str) {
        return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    function formatBytes(bytes) {
        if (!bytes) return '0 B';
        const k = 1024, sizes = ['B','KB','MB','GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return (bytes / Math.pow(k, i)).toFixed(1) + ' ' + sizes[i];
    }
});
