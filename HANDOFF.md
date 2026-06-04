# Handoff: Add To Project Roadmap Drafts Action

## Overview
This action allows users to append the current draft's content to a "Roadmap" Markdown file within a specific project folder located in a bookmarked directory (default: `ClaudeProjects` pointing to `/Users/fidelnamisi/Documents/Claude`).

## Technical Architecture
- **Language**: JavaScript (Drafts Action environment).
- **Storage**: External file system via `FileManager` and `Bookmark`.
- **Logic**: 
    1. Reads root bookmark directory.
    2. Filters subfolders as "Projects".
    3. Searches chosen project folder for any file containing "Roadmap" (case-insensitive).
    4. Appends draft content with `\n\n` spacing.

## Known Peculiarities & "Insider Knowledge"

### 1. Sandboxing & Bookmarks
Drafts cannot access `/Users/fidelnamisi/Documents/Claude` directly due to macOS/iOS sandboxing. 
- **The Kink**: The script relies on a Folder Bookmark named `ClaudeProjects`.
- **The Fix**: If the script fails immediately, ensure the bookmark is created in Drafts Settings > Bookmarks and points to the correct local path.

### 2. Path Handling (macOS vs. iOS)
`fm.listContents()` behavior varies by platform:
- **macOS**: Often returns partial paths (e.g., `/ProjectName/File.md`).
- **iOS**: Often returns just the filename (e.g., `File.md`).
- **The Logic**: The script includes an "Anti-Doubling" check:
  ```javascript
  if (cleanFileName.startsWith(cleanTarget)) {
      roadmapPath = "/" + cleanFileName;
  } else {
      roadmapPath = projectPath + "/" + cleanFileName;
  }
  ```
  If you see `//` or repeated folder names in the path error, look here.

### 3. Debugging
The script includes a `debugLog` array and a `log()` function. 
- On a write failure, it triggers an `alert()` containing the full trace of what folders it scanned and how it calculated the final path.
- **Tip**: Always ask the user for the "Debug Log" output from the alert box.

### 4. Special Options
The menu includes `NEW_PROJECT` and `NEW_ROADMAP_ONLY` at the bottom.
- `NEW_PROJECT` uses `fm.createDirectory()`.
- If a Roadmap is missing, it defaults to `Roadmap.md`.

## Future Maintenance
If the Drafts API changes for `Prompt` or `FileManager`, check the [Drafts Script Reference](https://scripting.getdrafts.com/). Common breaking changes involve method names (e.g., `addDivider` vs `addSeparator`).
