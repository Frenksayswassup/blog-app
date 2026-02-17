// =============================================
//  The Daily Draft v2 — Client-side JavaScript
// =============================================

document.addEventListener("DOMContentLoaded", function () {

  // ========== Mobile Navigation Toggle ==========
  var toggle = document.getElementById("mobileToggle");
  var nav = document.getElementById("mainNav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      nav.classList.toggle("open");
      var spans = toggle.querySelectorAll("span");
      if (nav.classList.contains("open")) {
        spans[0].style.transform = "rotate(45deg) translate(5px, 5px)";
        spans[1].style.opacity = "0";
        spans[2].style.transform = "rotate(-45deg) translate(5px, -5px)";
      } else {
        spans[0].style.transform = "none";
        spans[1].style.opacity = "1";
        spans[2].style.transform = "none";
      }
    });
  }

  // ========== Image Upload Preview ==========
  var fileInput = document.getElementById("image");
  var dropZone = document.getElementById("dropZone");
  var previewDiv = document.getElementById("imagePreview");
  var previewImg = document.getElementById("previewImg");
  var removeBtn = document.getElementById("removeImage");
  var uploadText = dropZone ? dropZone.querySelector(".file-upload-text") : null;

  function showPreview(file) {
    if (!file || !file.type.startsWith("image/")) return;

    var reader = new FileReader();
    reader.onload = function (e) {
      previewImg.src = e.target.result;
      previewDiv.style.display = "block";
      if (uploadText) uploadText.style.display = "none";
    };
    reader.readAsDataURL(file);
  }

  function clearPreview() {
    previewDiv.style.display = "none";
    previewImg.src = "";
    if (uploadText) uploadText.style.display = "block";
    if (fileInput) fileInput.value = "";
  }

  if (fileInput) {
    fileInput.addEventListener("change", function () {
      if (this.files && this.files[0]) {
        showPreview(this.files[0]);
      }
    });
  }

  if (removeBtn) {
    removeBtn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      clearPreview();
    });
  }

  // Drag & Drop
  if (dropZone) {
    dropZone.addEventListener("dragover", function (e) {
      e.preventDefault();
      dropZone.classList.add("dragover");
    });

    dropZone.addEventListener("dragleave", function () {
      dropZone.classList.remove("dragover");
    });

    dropZone.addEventListener("drop", function (e) {
      e.preventDefault();
      dropZone.classList.remove("dragover");
      var files = e.dataTransfer.files;
      if (files && files[0]) {
        // Transfer the dropped file to the file input
        var dt = new DataTransfer();
        dt.items.add(files[0]);
        fileInput.files = dt.files;
        showPreview(files[0]);
      }
    });
  }

  // ========== Textarea Auto-Resize ==========
  var textareas = document.querySelectorAll("textarea");
  textareas.forEach(function (textarea) {
    function autoResize() {
      textarea.style.height = "auto";
      textarea.style.height = textarea.scrollHeight + "px";
    }

    textarea.addEventListener("input", autoResize);

    // Resize on load if content exists (edit page)
    if (textarea.value.length > 0) {
      autoResize();
    }
  });

  // ========== Smooth Scroll to Comments ==========
  if (window.location.hash === "#comments") {
    var commentsSection = document.getElementById("comments");
    if (commentsSection) {
      setTimeout(function () {
        commentsSection.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }

  // ========== Category Bar Horizontal Scroll ==========
  var catBar = document.querySelector(".category-inner");
  if (catBar) {
    // Allow mouse wheel horizontal scroll
    catBar.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) {
        e.preventDefault();
        catBar.scrollLeft += e.deltaY;
      }
    }, { passive: false });
  }

  // ========== Simple Rich Editor: highlight / circle tools ==========
  function wrapSelectionWithSpan(className) {
    var sel = window.getSelection();
    if (!sel.rangeCount) return;
    var range = sel.getRangeAt(0);
    if (range.collapsed) return;

    var span = document.createElement('span');
    span.className = className;
    try {
      span.appendChild(range.extractContents());
      range.insertNode(span);
      // move caret after inserted span
      range.setStartAfter(span);
      sel.removeAllRanges();
      sel.addRange(range);
    } catch (e) {
      console.error('Could not apply format', e);
    }
  }

  function clearFormattingInSelection() {
    var sel = window.getSelection();
    if (!sel.rangeCount) return;
    var range = sel.getRangeAt(0);
    if (range.collapsed) return;
    var contents = range.extractContents();
    // unwrap any spans inside
    var frag = document.createDocumentFragment();
    var walker = document.createTreeWalker(contents, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null, false);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    // Flatten by using textContent
    frag.appendChild(document.createTextNode(contents.textContent));
    range.insertNode(frag);
  }

  function initEditor() {
    var editor = document.getElementById('editor');
    var hidden = document.getElementById('content');
    var toolbar = document.getElementById('editorToolbar');
    if (!editor || !hidden) return;

    // On form submit copy html
    var form = editor.closest('form');
    if (form) {
      form.addEventListener('submit', function (e) {
        hidden.value = editor.innerHTML;
      });
    }

    if (toolbar) {
      toolbar.addEventListener('click', function (ev) {
        var btn = ev.target.closest('button[data-action]');
        if (!btn) return;
        var action = btn.getAttribute('data-action');
        if (action === 'highlight') {
          wrapSelectionWithSpan('editor-highlight');
        } else if (action === 'circle') {
          wrapSelectionWithSpan('editor-circle');
        } else if (action === 'clear') {
          clearFormattingInSelection();
        }
      });
    }

    // Ensure editor placeholder behavior
    function ensurePlaceholder() {
      if (editor.textContent.trim().length === 0) {
        editor.classList.add('is-empty');
      } else {
        editor.classList.remove('is-empty');
      }
    }
    editor.addEventListener('input', function () {
      ensurePlaceholder();
      wrapEmojisIn(editor);
    });
    ensurePlaceholder();
  }

  // ========== Emoji wrap & hover ==========
  var emojiRegex = /([\u{1F300}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}])/u;

  function wrapEmojisIn(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (textNode) {
      var val = textNode.nodeValue;
      if (!val) return;
      if (emojiRegex.test(val)) {
        var frag = document.createDocumentFragment();
        for (var ch of val) {
          if (emojiRegex.test(ch)) {
            var span = document.createElement('span');
            span.className = 'emoji';
            span.textContent = ch;
            frag.appendChild(span);
          } else {
            frag.appendChild(document.createTextNode(ch));
          }
        }
        textNode.parentNode.replaceChild(frag, textNode);
      }
    });
  }

  // Wrap emojis in UI areas
  function initEmojiWrapping() {
    // Category labels and upload area
    document.querySelectorAll('.cat-radio-label, .file-upload-text, .back-link').forEach(function (el) {
      wrapEmojisIn(el);
    });
  }

  // Initialize editor and emoji handling
  initEditor();
  initEmojiWrapping();

  // ========== Context menu and drawing overlay ==========
  function initContextMenuAndDrawing() {
    var editor = document.getElementById('editor');
    var menu = document.getElementById('editorContextMenu');
    var canvas = document.getElementById('drawLayer');
    if (!editor || !menu || !canvas) return;

    // Ensure editor is positioned for overlays
    editor.style.position = editor.style.position || 'relative';

    // Show custom menu when right-clicking with a selection
    editor.addEventListener('contextmenu', function (e) {
      var sel = window.getSelection();
      if (sel && sel.toString().trim().length > 0) {
        e.preventDefault();
        menu.style.display = 'flex';
        menu.style.position = 'absolute';
        // position relative to editor
        var rect = editor.getBoundingClientRect();
        menu.style.left = (e.clientX - rect.left) + 'px';
        menu.style.top = (e.clientY - rect.top) + 'px';
      }
    });

    // Hide menu on click elsewhere
    document.addEventListener('click', function (e) {
      if (!menu.contains(e.target)) menu.style.display = 'none';
    });

    // Menu actions: highlight colors or draw
    menu.addEventListener('click', function (e) {
      var color = e.target.getAttribute('data-color');
      var action = e.target.getAttribute('data-action');
      if (color) {
        wrapSelectionWithSpan('editor-highlight editor-highlight-' + color);
        menu.style.display = 'none';
      } else if (action === 'draw') {
        menu.style.display = 'none';
        startDrawingMode();
      }
    });

    // Drawing implementation (simple freehand stroke saved as image overlay)
    var drawing = false;
    var ctx = canvas.getContext('2d');
    var points = [];

    function resetCanvasSize() {
      var rect = editor.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      canvas.style.position = 'absolute';
      canvas.style.left = '0';
      canvas.style.top = '0';
      canvas.style.zIndex = '20';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(192,86,43,0.9)';
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
    }

    function startDrawingMode() {
      resetCanvasSize();
      canvas.style.display = 'block';
      canvas.style.cursor = 'crosshair';
      points = [];
      drawing = false;
      canvas.focus();
    }

    function finishDrawingAndEmbed() {
      // If nothing drawn, cancel
      if (points.length < 2) {
        canvas.style.display = 'none';
        return;
      }

      // get bounding box of non-empty pixels
      var imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      var minX = imgData.width, minY = imgData.height, maxX = 0, maxY = 0;
      for (var y = 0; y < imgData.height; y++) {
        for (var x = 0; x < imgData.width; x++) {
          var idx = (y * imgData.width + x) * 4 + 3; // alpha channel
          if (imgData.data[idx] > 10) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (minX > maxX || minY > maxY) {
        canvas.style.display = 'none';
        return;
      }

      // create a temporary canvas for the cropped drawing
      var cropW = maxX - minX + 4;
      var cropH = maxY - minY + 4;
      var cropCanvas = document.createElement('canvas');
      var dpr = window.devicePixelRatio || 1;
      cropCanvas.width = cropW;
      cropCanvas.height = cropH;
      var cropCtx = cropCanvas.getContext('2d');
      cropCtx.drawImage(canvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);

      var dataURL = cropCanvas.toDataURL('image/png');

      // position relative to editor
      var rect = editor.getBoundingClientRect();
      var left = (minX / (window.devicePixelRatio || 1));
      var top = (minY / (window.devicePixelRatio || 1));

      // create image element and append to editor as overlay
      var img = document.createElement('img');
      img.src = dataURL;
      img.className = 'overlay-drawing';
      img.style.position = 'absolute';
      img.style.left = left + 'px';
      img.style.top = top + 'px';
      img.style.pointerEvents = 'none';
      editor.appendChild(img);

      // hide canvas and clear
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.style.display = 'none';
    }

    // Pointer events for drawing
    canvas.addEventListener('pointerdown', function (e) {
      drawing = true;
      var rect = canvas.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      points.push({ x: x, y: y });
      ctx.beginPath();
      ctx.moveTo(x, y);
    });

    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      var rect = canvas.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      ctx.lineTo(x, y);
      ctx.stroke();
      points.push({ x: x, y: y });
    });

    document.addEventListener('pointerup', function (e) {
      if (!canvas) return;
      if (drawing) {
        drawing = false;
        finishDrawingAndEmbed();
      }
    });

    // Cancel drawing on Esc
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && canvas.style.display === 'block') {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.style.display = 'none';
      }
    });

    // Recalculate canvas size on resize
    window.addEventListener('resize', function () {
      if (canvas.style.display === 'block') resetCanvasSize();
    });
  }

  initContextMenuAndDrawing();
});
