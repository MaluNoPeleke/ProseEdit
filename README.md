# MarkEdit ProseMark Extension

A MarkEdit extension that adds WYSIWYM ("What You See Is What You Mean") markdown editing capabilities, similar to Typora or Obsidian.

## Features

- **Inline Styles**: Edit text with *italics*, **bold**, `code`, and ~~strikethrough~~ directly in the editor
- **Clickable Links**: Click on links to open them in your browser
- **Images**: View images inline while editing
- **Syntax Highlighting**: Enhanced markdown syntax highlighting
- **Modern Theme**: Clean, modern styling that matches macOS

## Installation

### Automatic

1. Copy `dist/markedit-prosemark.js` to:
   ```
   ~/Library/Containers/app.cyan.markedit/Data/Documents/scripts/
   ```

2. Restart MarkEdit

### Manual Build

```bash
npm install
npm run build
```

Then copy the built file to the scripts directory.

## Usage

After installation, ProseMark features will be automatically enabled for all Markdown files. The extension adds:

- Enhanced inline styling
- Clickable links
- Improved markdown highlighting
- Modern editor theme

## Menu

The extension adds a "ProseMark" menu item under the Extensions submenu in the status bar.

## License

MIT