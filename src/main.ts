// ProseMark - WYSIWYM Markdown Editor for MarkEdit

(function() {
  'use strict';

  console.log('[ProseMark] Loading...');

  var checkInterval = setInterval(function() {
    if (typeof MarkEdit !== 'undefined' && MarkEdit.addMainMenuItem) {
      clearInterval(checkInterval);
      initProseMark();
    }
  }, 100);

  setTimeout(function() {
    clearInterval(checkInterval);
  }, 10000);

  function initProseMark() {
    console.log('[ProseMark] Initializing...');

    try {
      MarkEdit.addExtension(MarkEdit.codemirror.view.EditorView.theme({
        '.cm-content': {
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
          fontSize: '15px',
          lineHeight: '1.6',
        },
        '.cm-activeLine': {
          backgroundColor: 'rgba(84,174,255,0.08)',
        },
      }));
      console.log('[ProseMark] Theme added');
    } catch (e) {
      console.error('[ProseMark] Theme error:', e);
    }

    try {
      // Add main menu
      MarkEdit.addMainMenuItem({
        name: 'ProseMark',
        submenu: [
          {
            name: 'Bold',
            shortcut: 'Cmd-B',
            action: function() {
              var view = MarkEdit.editorAPI && MarkEdit.editorAPI.getActiveEditorView();
              if (view) {
                var sel = view.state.selection.main;
                var text = view.state.sliceDoc(sel.from, sel.to);
                view.dispatch({
                  changes: { from: sel.from, to: sel.to, insert: '**' + text + '**' },
                });
              }
            },
          },
          {
            name: 'Italic',
            shortcut: 'Cmd-I',
            action: function() {
              var view = MarkEdit.editorAPI && MarkEdit.editorAPI.getActiveEditorView();
              if (view) {
                var sel = view.state.selection.main;
                var text = view.state.sliceDoc(sel.from, sel.to);
                view.dispatch({
                  changes: { from: sel.from, to: sel.to, insert: '*' + text + '*' },
                });
              }
            },
          },
          {
            name: 'Code',
            shortcut: 'Cmd-`',
            action: function() {
              var view = MarkEdit.editorAPI && MarkEdit.editorAPI.getActiveEditorView();
              if (view) {
                var sel = view.state.selection.main;
                var text = view.state.sliceDoc(sel.from, sel.to);
                view.dispatch({
                  changes: { from: sel.from, to: sel.to, insert: '`' + text + '`' },
                });
              }
            },
          },
          { name: 'Separator' },
          {
            name: 'Heading 1',
            action: function() {
              var view = MarkEdit.editorAPI && MarkEdit.editorAPI.getActiveEditorView();
              if (view) {
                var line = view.state.doc.lineAt(view.state.selection.main.head);
                view.dispatch({ changes: { from: line.from, insert: '# ' } });
              }
            },
          },
          {
            name: 'Heading 2',
            action: function() {
              var view = MarkEdit.editorAPI && MarkEdit.editorAPI.getActiveEditorView();
              if (view) {
                var line = view.state.doc.lineAt(view.state.selection.main.head);
                view.dispatch({ changes: { from: line.from, insert: '## ' } });
              }
            },
          },
          {
            name: 'Heading 3',
            action: function() {
              var view = MarkEdit.editorAPI && MarkEdit.editorAPI.getActiveEditorView();
              if (view) {
                var line = view.state.doc.lineAt(view.state.selection.main.head);
                view.dispatch({ changes: { from: line.from, insert: '### ' } });
              }
            },
          },
          { name: 'Separator' },
          {
            name: 'Bullet List',
            action: function() {
              var view = MarkEdit.editorAPI && MarkEdit.editorAPI.getActiveEditorView();
              if (view) {
                var line = view.state.doc.lineAt(view.state.selection.main.head);
                view.dispatch({ changes: { from: line.from, insert: '- ' } });
              }
            },
          },
          {
            name: 'Numbered List',
            action: function() {
              var view = MarkEdit.editorAPI && MarkEdit.editorAPI.getActiveEditorView();
              if (view) {
                var line = view.state.doc.lineAt(view.state.selection.main.head);
                view.dispatch({ changes: { from: line.from, insert: '1. ' } });
              }
            },
          },
          {
            name: 'Task List',
            action: function() {
              var view = MarkEdit.editorAPI && MarkEdit.editorAPI.getActiveEditorView();
              if (view) {
                var line = view.state.doc.lineAt(view.state.selection.main.head);
                view.dispatch({ changes: { from: line.from, insert: '- [ ] ' } });
              }
            },
          },
          { name: 'Separator' },
          {
            name: 'Link',
            action: function() {
              var view = MarkEdit.editorAPI && MarkEdit.editorAPI.getActiveEditorView();
              if (view) {
                var sel = view.state.selection.main;
                var text = view.state.sliceDoc(sel.from, sel.to);
                view.dispatch({
                  changes: { from: sel.from, to: sel.to, insert: '[' + text + '](url)' },
                });
              }
            },
          },
          {
            name: 'Image',
            action: function() {
              var view = MarkEdit.editorAPI && MarkEdit.editorAPI.getActiveEditorView();
              if (view) {
                var sel = view.state.selection.main;
                var text = view.state.sliceDoc(sel.from, sel.to);
                view.dispatch({
                  changes: { from: sel.from, to: sel.to, insert: '![' + text + '](url)' },
                });
              }
            },
          },
          {
            name: 'Blockquote',
            action: function() {
              var view = MarkEdit.editorAPI && MarkEdit.editorAPI.getActiveEditorView();
              if (view) {
                var line = view.state.doc.lineAt(view.state.selection.main.head);
                view.dispatch({ changes: { from: line.from, insert: '> ' } });
              }
            },
          },
          {
            name: 'Code Block',
            action: function() {
              var view = MarkEdit.editorAPI && MarkEdit.editorAPI.getActiveEditorView();
              if (view) {
                var sel = view.state.selection.main;
                var text = view.state.sliceDoc(sel.from, sel.to);
                view.dispatch({
                  changes: { from: sel.from, to: sel.to, insert: '```\n' + text + '\n```' },
                });
              }
            },
          },
          { name: 'Separator' },
          {
            name: 'Horizontal Rule',
            action: function() {
              var view = MarkEdit.editorAPI && MarkEdit.editorAPI.getActiveEditorView();
              if (view) {
                var line = view.state.doc.lineAt(view.state.selection.main.head);
                view.dispatch({ changes: { from: line.from, insert: '\n---\n' } });
              }
            },
          },
        ],
      });
      console.log('[ProseMark] Menu created');
    } catch (e) {
      console.error('[ProseMark] Menu error:', e);
    }

    console.log('[ProseMark] Ready');
  }
})();