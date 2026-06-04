// Add To Project Roadmap
// 
// Appends the current draft to a "Roadmap" file in your Claude Projects folder.
// 
// Requirements:
// 1. Create a Folder Bookmark in Drafts named "ClaudeProjects" 
//    pointing to /Users/fidelnamisi/Documents/Claude
// 
// Features:
// - Scans for existing Roadmap files (Roadmap.md, etc.)
// - Creates new projects or roadmaps on the fly
// - Smart path handling for macOS/iOS compatibility
// - Built-in debug logging on failure

let f = () => {
    // CONFIGURATION:
    // Drafts is sandboxed. To access folders outside the Drafts container, 
    // you MUST create a Folder Bookmark in Drafts Settings > Bookmarks.
    // Name the bookmark "ClaudeProjects" and point it to:
    // /Users/fidelnamisi/Documents/Claude
    
    let bookmark = Bookmark.findOrCreate("ClaudeProjects");
    let fm = FileManager.createForBookmark(bookmark);
    
    if (!fm) {
        alert("Error: Could not initialize FileManager for 'ClaudeProjects'.\n\nEnsure you have granted folder access when prompted.");
        return false;
    }

    // 1. Read projects folder
    let folders = fm.listContents("/") || []; // Read from the root of the bookmark
    
    // Filter to only include directories and remove leading slashes
    let projects = folders
        .filter(name => !name.includes("."))
        .map(name => name.startsWith("/") ? name.substring(1) : name);

    // 2. Present project options
    let p = Prompt.create();
    p.title = "Add To Project Roadmap";
    p.message = "Select a project to append this draft to its Roadmap.";

    // Add buttons for existing projects
    for (let project of projects) {
        p.addButton(project);
    }

    // Add special options at the bottom
    p.addDivider();
    p.addButton("🛠 Create Roadmap in Existing Project", "NEW_ROADMAP_ONLY");
    p.addButton("➕ Create New Project", "NEW_PROJECT");

    if (!p.show()) {
        return false;
    }

    let selectedProject = p.buttonPressed;
    let targetProject = "";

    // 3. User selects project or special option
    if (selectedProject === "NEW_PROJECT") {
        let np = Prompt.create();
        np.title = "New Project";
        np.addTextField("projectName", "Project Name", "");
        np.addButton("Create");
        
        if (np.show()) {
            targetProject = np.fieldValues["projectName"];
            if (targetProject.length > 0) {
                fm.createDirectory("/" + targetProject);
            } else {
                alert("Project name cannot be empty.");
                return false;
            }
        } else {
            return false;
        }
    } else if (selectedProject === "NEW_ROADMAP_ONLY") {
        // Just show the list again to select which one gets a new roadmap
        let rp = Prompt.create();
        rp.title = "Select Project for New Roadmap";
        for (let project of projects) {
            rp.addButton(project);
        }
        if (rp.show()) {
            targetProject = rp.buttonPressed;
        } else {
            return false;
        }
    } else {
        targetProject = selectedProject;
    }

    // 4. Find/create Roadmap file
    // Ensure targetProject doesn't have a leading slash from the UI mapping
    let cleanTarget = targetProject.startsWith("/") ? targetProject.substring(1) : targetProject;
    let projectPath = "/" + cleanTarget;
    
    let contents = fm.listContents(projectPath) || [];
    log("Contents of " + projectPath + ": " + JSON.stringify(contents));

    let roadmapFile = contents.find(f => f.toLowerCase().includes("roadmap"));
    
    let roadmapPath = "";
    let existingContent = "";

    if (roadmapFile) {
        // Drafts listContents can sometimes return full paths or just names depending on OS
        // We strip any existing slash from the filename before joining
        let cleanFileName = roadmapFile.startsWith("/") ? roadmapFile.substring(1) : roadmapFile;
        
        // If the filename already contains the project path, don't double it
        if (cleanFileName.startsWith(cleanTarget)) {
            roadmapPath = "/" + cleanFileName;
        } else {
            roadmapPath = projectPath + "/" + cleanFileName;
        }
        
        log("Existing Roadmap detected: " + roadmapFile);
        log("Calculated roadmapPath: " + roadmapPath);
        existingContent = fm.readString(roadmapPath) || "";
    } else {
        // If it doesn't exist, create Roadmap.md
        roadmapPath = projectPath + "/Roadmap.md";
        log("No Roadmap found. Defaulting to: " + roadmapPath);
        existingContent = "";
    }

    // Append mode logic
    let newContent = draft.content;
    let finalContent = "";

    if (existingContent.length > 0) {
        finalContent = existingContent.trimEnd() + "\n\n" + newContent;
    } else {
        finalContent = newContent;
    }

    // Write back to file
    if (fm.writeString(roadmapPath, finalContent)) {
        app.displaySuccessMessage("Added to " + targetProject + " Roadmap");
        return true;
    } else {
        let errorMsg = "Failed to write to " + roadmapPath + "\n\nDebug Log:\n" + debugLog.join("\n");
        alert(errorMsg);
        console.log(errorMsg);
        return false;
    }
}

let debugLog = [];
function log(msg) {
    debugLog.push(msg);
}

if (app.isPro) {
    if (!f()) {
        context.cancel();
    }
}
else {
    alert("Drafts Pro features required to use this action.");
}
