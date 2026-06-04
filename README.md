# Drafts Actions

A collection of custom Drafts actions for streamlined workflows.

## Action: Add To Project Roadmap

Appends the current draft to a "Roadmap" Markdown file within a specific project folder in your Claude Projects directory.

### Drafts Action Description
(Copy and paste this into the **Description** panel in Drafts)

> Appends the current draft to a "Roadmap" file in your Claude Projects folder.
> 
> Setup: Create a Folder Bookmark named "ClaudeProjects" pointing to your projects directory.
> 
> Features:
> - Auto-detects existing Roadmap files (Roadmap.md, etc.)
> - Option to create new projects or roadmap files on the fly
> - Cross-platform path handling (macOS/iOS)
> - Built-in debug logging for troubleshooting path or permission issues.

### Installation
1. Create a new Action in Drafts.
2. Add a **Script** step.
3. Paste the code from `Add To Project Roadmap.js` into the script step.
4. **Important**: Go to Drafts **Settings > Bookmarks** and create a Folder Bookmark named `ClaudeProjects` pointing to `/Users/fidelnamisi/Documents/Claude`.

### Technical Details
See [HANDOFF.md](./HANDOFF.md) for detailed technical notes on sandboxing, path handling, and debugging.
