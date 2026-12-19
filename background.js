chrome.downloads.onDeterminingFilename.addListener(
    function (item, suggest) {

        chrome.storage.local.get({
            sortingEnabled: true,
            customFolders: {},
            customRules: [],
            dateSortingEnabled: false,
            enabledCategories: [
                "Images",
                "Documents",
                "Videos",
                "Music",
                "Archives",
                "Code",
                "Software",
                "Fonts",
                "Ebooks",
                "Backups",
                "Others"
            ]
        }, function (data) {

            if (!data.sortingEnabled) {
                suggest();
                return;
            }

            const fileName = item.filename.split(/[\\/]/).pop();

            const extension = fileName.includes(".")
                ? fileName.split(".").pop().toLowerCase()
                : "";

            let folder = "Others";

            // Default sorting categories

            if (["jpg", "png", "jpeg", "gif", "webp", "svg"].includes(extension)) {
                folder = "Images";
            }

            else if (["pdf", "doc", "docx", "txt", "ppt", "pptx", "xls", "xlsx"].includes(extension)) {
                folder = "Documents";
            }

            else if (["mp4", "mkv", "avi", "mov", "webm"].includes(extension)) {
                folder = "Videos";
            }

            else if (["mp3", "wav", "aac", "flac"].includes(extension)) {
                folder = "Music";
            }

            else if (["zip", "rar", "7z", "tar", "gz"].includes(extension)) {
                folder = "Archives";
            }

            else if (["html", "css", "js", "py", "java", "c", "cpp", "json"].includes(extension)) {
                folder = "Code";
            }

            else if (["exe", "msi", "apk"].includes(extension)) {
                folder = "Software";
            }

            else if (["ttf", "otf", "woff", "woff2"].includes(extension)) {
                folder = "Fonts";
            }

            else if (["epub", "mobi", "azw", "azw3"].includes(extension)) {
                folder = "Ebooks";
            }

            else if (["bak", "old", "backup"].includes(extension)) {
                folder = "Backups";
            }

            // Check custom sorting rules

            const customRule = data.customRules.find(
                rule => rule.extension === extension
            );

            let destinationFolder;

            if (customRule) {
                destinationFolder = customRule.folder;
            } else {

                if (!data.enabledCategories.includes(folder)) {
                    suggest();
                    return;
                }

                destinationFolder =
                    data.customFolders[folder] || folder;
            }

            // Date-wise organization

            if (data.dateSortingEnabled) {

                const now = new Date();

                const year = now.getFullYear();

                const month = now.toLocaleString("en-US", {
                    month: "long"
                });

                destinationFolder += "/" + year + "/" + month;
            }

            // Organize the downloaded file

            suggest({
                filename: destinationFolder + "/" + fileName,
                conflictAction: "uniquify"
            });

            // Update download counter

            chrome.storage.local.get({
                sortedCount: 0
            }, function (stats) {

                chrome.storage.local.set({
                    sortedCount: stats.sortedCount + 1
                });

            });

        });

        return true;
    }
);


// Recent Downloads History

chrome.downloads.onChanged.addListener(async function (delta) {

    if (delta.state?.current !== "complete") {
        return;
    }

    const [file] = await chrome.downloads.search({
        id: delta.id
    });

    if (!file) return;

    const parts = file.filename.split(/[\\/]/);
    const fileName = parts.pop();
    const folder = parts.pop() || "Downloads";

    const data = await chrome.storage.local.get({
        downloadHistory: []
    });

    const history = data.downloadHistory;

    history.unshift({
        name: fileName,
        folder: folder,
        date: new Date().toLocaleString()
    });

    await chrome.storage.local.set({
        downloadHistory: history.slice(0, 10)
    });

});