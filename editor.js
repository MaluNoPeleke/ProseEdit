// ProseMark - WYSIWYM Markdown Editor for MarkEdit
// With inline toolbar and toggle formatting

(function() {
  'use strict';

  console.log('[ProseMark] Loading...');

  var attempts = 0;
  var maxAttempts = 50;
  var toolbarContainer = null;

  function tryInit() {
    attempts++;
    if (typeof MarkEdit === 'undefined' || !MarkEdit.addMainMenuItem || !MarkEdit.codemirror) {
      if (attempts < maxAttempts) {
        setTimeout(tryInit, 100);
      } else {
        console.log('[ProseMark] Max attempts reached');
      }
      return;
    }

    console.log('[ProseMark] Initializing...');

    var view = MarkEdit.codemirror.view;
    var EditorView = view.EditorView;

    // Create toolbar CSS
    var style = document.createElement('style');
    style.textContent = `
      .prosemark-toolbar {
        position: absolute;
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 6px 8px;
        background: rgba(255,255,255,0.98);
        border: 1px solid #d0d7de;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 1000;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        font-size: 13px;
      }
      .prosemark-toolbar.dark {
        background: rgba(36,41,46,0.98);
        border-color: #30363d;
      }
      .prosemark-toolbar button {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        border: none;
        background: transparent;
        border-radius: 4px;
        cursor: pointer;
        color: #24292f;
        font-size: 14px;
        font-weight: bold;
        transition: background 0.15s;
      }
      .prosemark-toolbar.dark button {
        color: #c9d1d9;
      }
      .prosemark-toolbar button:hover {
        background: rgba(175,184,193,0.3);
      }
      .prosemark-toolbar.dark button:hover {
        background: rgba(110,118,129,0.3);
      }
      .prosemark-toolbar button:active {
        background: rgba(84,174,255,0.3);
      }
      .prosemark-toolbar button.active {
        background: rgba(84,174,255,0.3);
        color: #0969da;
      }
      .prosemark-toolbar.dark button.active {
        color: #58a6ff;
      }
      .prosemark-toolbar .separator {
        width: 1px;
        height: 20px;
        background: #d0d7de;
        margin: 0 4px;
      }
      .prosemark-toolbar.dark .separator {
        background: #30363d;
      }
    `;
    document.head.appendChild(style);

    // Create toolbar element
    function createToolbar() {
      var toolbar = document.createElement('div');
      toolbar.className = 'prosemark-toolbar';
      toolbar.style.display = 'none';
      
      var buttons = [
        { icon: 'B', title: 'Bold (toggle)', action: 'bold' },
        { icon: 'I', title: 'Italic (toggle)', action: 'italic' },
        { icon: 'S', title: 'Strikethrough (toggle)', action: 'strikethrough' },
        { icon: '</>', title: 'Code (toggle)', action: 'code' },
        { type: 'separator' },
        { icon: 'H1', title: 'Heading 1', action: 'h1' },
        { icon: 'H2', title: 'Heading 2', action: 'h2' },
        { icon: 'H3', title: 'Heading 3', action: 'h3' },
        { type: 'separator' },
        { icon: '•', title: 'Bullet List', action: 'bullet' },
        { icon: '1.', title: 'Numbered List', action: 'numbered' },
        { icon: '☑', title: 'Task List', action: 'task' },
        { type: 'separator' },
        { icon: '🔗', title: 'Link', action: 'link' },
        { icon: '🖼', title: 'Image', action: 'image' },
        { icon: '"', title: 'Blockquote', action: 'quote' },
        { icon: '{ }', title: 'Code Block', action: 'codeblock' },
      ];

      buttons.forEach(function(btn) {
        if (btn.type === 'separator') {
          var sep = document.createElement('div');
          sep.className = 'separator';
          toolbar.appendChild(sep);
        } else {
          var button = document.createElement('button');
          button.textContent = btn.icon;
          button.title = btn.title;
          button.dataset.action = btn.action;
          button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            handleToolbarAction(btn.action);
          });
          toolbar.appendChild(button);
        }
      });

      return toolbar;
    }

    function getActiveView() {
      return MarkEdit.editorView;
    }

    // Toggle functions
    function toggleFormat(text, prefix, suffix) {
      var hasPrefix = text.startsWith(prefix);
      var hasSuffix = text.endsWith(suffix);
      
      if (hasPrefix && hasSuffix && text.length > prefix.length + suffix.length) {
        // Remove formatting
        return text.substring(prefix.length, text.length - suffix.length);
      } else {
        // Add formatting
        return prefix + text + suffix;
      }
    }

    function toggleBold(text) {
      return toggleFormat(text, '**', '**');
    }

    function toggleItalic(text) {
      return toggleFormat(text, '*', '*');
    }

    function toggleStrikethrough(text) {
      return toggleFormat(text, '~~', '~~');
    }

    function toggleCode(text) {
      // For inline code, check if already wrapped
      var hasPrefix = text.startsWith('`');
      var hasSuffix = text.endsWith('`');
      
      if (hasPrefix && hasSuffix && text.length > 2) {
        return text.substring(1, text.length - 1);
      } else {
        return '`' + text + '`';
      }
    }

    function handleToolbarAction(action) {
      var view = getActiveView();
      if (!view) return;

      var sel = view.state.selection.main;
      var text = view.state.sliceDoc(sel.from, sel.to);
      var newText = text;

      switch(action) {
        case 'bold':
          newText = toggleBold(text);
          break;
        case 'italic':
          newText = toggleItalic(text);
          break;
        case 'strikethrough':
          newText = toggleStrikethrough(text);
          break;
        case 'code':
          newText = toggleCode(text);
          break;
        case 'h1':
          var line1 = view.state.doc.lineAt(sel.from);
          var prefix1 = line1.text.startsWith('# ') ? '' : 
                       line1.text.startsWith('## ') ? '#' :
                       line1.text.startsWith('### ') ? '##' : '#';
          view.dispatch({ changes: { from: line1.from, insert: prefix1 + ' ' } });
          return;
        case 'h2':
          var line2 = view.state.doc.lineAt(sel.from);
          var prefix2 = line2.text.startsWith('## ') ? '' : 
                       line2.text.startsWith('# ') ? '##' :
                       line2.text.startsWith('### ') ? '##' : '##';
          view.dispatch({ changes: { from: line2.from, insert: prefix2 + ' ' } });
          return;
        case 'h3':
          var line3 = view.state.doc.lineAt(sel.from);
          var prefix3 = line3.text.startsWith('### ') ? '' : 
                       line3.text.startsWith('## ') ? '###' :
                       line3.text.startsWith('# ') ? '###' : '###';
          view.dispatch({ changes: { from: line3.from, insert: prefix3 + ' ' } });
          return;
        case 'bullet':
          var lineB = view.state.doc.lineAt(sel.from);
          var prefixB = lineB.text.startsWith('- ') ? '' : '- ';
          view.dispatch({ changes: { from: lineB.from, insert: prefixB } });
          return;
        case 'numbered':
          var lineN = view.state.doc.lineAt(sel.from);
          var prefixN = lineN.text.match(/^\d+\.\s/) ? '' : '1. ';
          view.dispatch({ changes: { from: lineN.from, insert: prefixN } });
          return;
        case 'task':
          var lineT = view.state.doc.lineAt(sel.from);
          var prefixT = lineT.text.startsWith('- [') ? '' : '- [ ] ';
          view.dispatch({ changes: { from: lineT.from, insert: prefixT } });
          return;
        case 'link':
          var hasLink = text.match(/^\[.*\]\(.*\)$/);
          if (hasLink) {
            // Extract text from link
            var match = text.match(/^\[(.*)\]\(.*\)$/);
            newText = match ? match[1] : text;
          } else {
            newText = '[' + text + '](url)';
          }
          break;
        case 'image':
          var hasImage = text.match(/^!\[.*\]\(.*\)$/);
          if (hasImage) {
            var imgMatch = text.match(/^!\[(.*)\]\(.*\)$/);
            newText = imgMatch ? imgMatch[1] : text;
          } else {
            newText = '![' + text + '](url)';
          }
          break;
        case 'quote':
          var lineQ = view.state.doc.lineAt(sel.from);
          var prefixQ = lineQ.text.startsWith('> ') ? '' : '> ';
          view.dispatch({ changes: { from: lineQ.from, insert: prefixQ } });
          return;
        case 'codeblock':
          var hasBlock = text.match(/^```[\s\S]*```$/);
          if (hasBlock) {
            newText = text.replace(/^```\n?/, '').replace(/\n?```$/, '');
          } else {
            newText = '```\n' + text + '\n```';
          }
          break;
      }

      view.dispatch({ changes: { from: sel.from, to: sel.to, insert: newText } });
      hideToolbar();
    }

    function showToolbar(rect) {
      if (!toolbarContainer) {
        toolbarContainer = createToolbar();
        document.body.appendChild(toolbarContainer);
      }

      var scrollX = window.scrollX;
      var scrollY = window.scrollY;
      
      toolbarContainer.style.display = 'flex';
      toolbarContainer.style.left = (rect.left + scrollX + rect.width/2 - 100) + 'px';
      toolbarContainer.style.top = (rect.top + scrollY - 45) + 'px';

      // Check dark mode
      var isDark = document.body.classList.contains('dark') || 
                   window.matchMedia('(prefers-color-scheme: dark)').matches;
      toolbarContainer.classList.toggle('dark', isDark);

      // Highlight active formatting buttons
      updateToolbarState();
    }

    function updateToolbarState() {
      var view = getActiveView();
      if (!view || !toolbarContainer) return;

      var sel = view.state.selection.main;
      var text = view.state.sliceDoc(sel.from, sel.to);

      var buttons = toolbarContainer.querySelectorAll('button');
      buttons.forEach(function(btn) {
        var action = btn.dataset.action;
        btn.classList.remove('active');
        
        if (action === 'bold' && text.startsWith('**') && text.endsWith('**') && text.length > 4) {
          btn.classList.add('active');
        }
        if (action === 'italic' && text.startsWith('*') && text.endsWith('*') && !text.startsWith('**') && text.length > 2) {
          btn.classList.add('active');
        }
        if (action === 'strikethrough' && text.startsWith('~~') && text.endsWith('~~') && text.length > 4) {
          btn.classList.add('active');
        }
        if (action === 'code' && text.startsWith('`') && text.endsWith('`') && text.length > 2) {
          btn.classList.add('active');
        }
      });
    }

    function hideToolbar() {
      if (toolbarContainer) {
        toolbarContainer.style.display = 'none';
      }
    }

    function checkSelection() {
      var view = getActiveView();
      if (!view) return;

      var sel = view.state.selection.main;
      var hasSelection = sel.from !== sel.to;

      if (hasSelection && (sel.to - sel.from) > 0) {
        try {
          var coords = view.coordsAtPos(sel.from);
          var coordsEnd = view.coordsAtPos(sel.to);
          
          if (coords && coordsEnd) {
            var rect = {
              left: coords.left,
              right: coordsEnd.right,
              top: coords.top,
              bottom: coords.bottom,
              width: coordsEnd.right - coords.left,
              height: coordsEnd.bottom - coords.top
            };
            showToolbar(rect);
          }
        } catch(e) {
          hideToolbar();
        }
      } else {
        hideToolbar();
      }
    }

    MarkEdit.onEditorReady(function() {
      var view = getActiveView();
      if (!view) return;

      view.dom.addEventListener('blur', function(e) {
        setTimeout(hideToolbar, 200);
      });

      view.dom.addEventListener('focus', function() {
        checkSelection();
      });

      view.dom.addEventListener('mouseup', function() {
        setTimeout(checkSelection, 50);
      });

      view.dom.addEventListener('keyup', function() {
        setTimeout(checkSelection, 50);
      });

      if (view.dom.parentElement) {
        view.dom.parentElement.addEventListener('scroll', function() {
          hideToolbar();
        });
      }

      console.log('[ProseMark] Editor ready');
    });

    // Theme extension
    var prosemarkTheme = EditorView.theme({
      '.cm-content': {
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
        fontSize: '15px',
        lineHeight: '1.7',
      },
      '.cm-line': {
        padding: '2px 16px',
      },
      '.cm-activeLine': {
        backgroundColor: 'rgba(84,174,255,0.05)',
      },
    });

    MarkEdit.addExtension(prosemarkTheme);

    // Menu
    MarkEdit.addMainMenuItem({
      title: 'ProseMark',
      icon: 'textformat',
      children: [
        { title: 'Format', label: true },
        { separator: true },
        {
          title: 'Bold (toggle)',
          key: 'B',
          modifiers: ['Command'],
          action: function() { handleToolbarAction('bold'); }
        },
        {
          title: 'Italic (toggle)',
          key: 'I',
          modifiers: ['Command'],
          action: function() { handleToolbarAction('italic'); }
        },
        {
          title: 'Code (toggle)',
          key: '`',
          modifiers: ['Command'],
          action: function() { handleToolbarAction('code'); }
        },
        { separator: true },
        {
          title: 'Heading 1',
          action: function() { handleToolbarAction('h1'); }
        },
        {
          title: 'Heading 2',
          action: function() { handleToolbarAction('h2'); }
        },
        {
          title: 'Heading 3',
          action: function() { handleToolbarAction('h3'); }
        },
        { separator: true },
        {
          title: 'Bullet List',
          action: function() { handleToolbarAction('bullet'); }
        },
        {
          title: 'Numbered List',
          action: function() { handleToolbarAction('numbered'); }
        },
        {
          title: 'Task List',
          action: function() { handleToolbarAction('task'); }
        },
        { separator: true },
        {
          title: 'Link',
          action: function() { handleToolbarAction('link'); }
        },
        {
          title: 'Image',
          action: function() { handleToolbarAction('image'); }
        },
        {
          title: 'Blockquote',
          action: function() { handleToolbarAction('quote'); }
        },
        {
          title: 'Code Block',
          action: function() { handleToolbarAction('codeblock'); }
        },
      ],
    });

    console.log('[ProseMark] Ready with toggle');
  }

  tryInit();
})();