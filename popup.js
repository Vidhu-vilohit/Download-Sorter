

const toggleBtn = document.getElementById("toggleBtn");
const toggleStatus = document.getElementById("toggleStatus");

let sortingEnabled = true;

function updateToggle() {
    toggleBtn.textContent = sortingEnabled
        ? "Turn Sorting OFF"
        : "Turn Sorting ON";

    toggleStatus.textContent = sortingEnabled
        ? "Automatic Sorting: ON"
        : "Automatic Sorting: OFF";

    toggleStatus.style.color = sortingEnabled
        ? "#34d399"
        : "#ef4444";
}

chrome.storage.local.get({ sortingEnabled: true }, function (data) {
    sortingEnabled = data.sortingEnabled;
    updateToggle();
});

toggleBtn.addEventListener("click", function () {
    sortingEnabled = !sortingEnabled;

    chrome.storage.local.set({ sortingEnabled });
    updateToggle();
});
const sortedCount = document.getElementById("sortedCount");

chrome.storage.local.get({ sortedCount: 0 }, function (data) {
    sortedCount.textContent = data.sortedCount;
});

chrome.storage.onChanged.addListener(function (changes, area) {
    if (area === "local" && changes.sortedCount) {
        sortedCount.textContent = changes.sortedCount.newValue;
    }
});
const resetBtn = document.getElementById("resetBtn");

resetBtn.addEventListener("click", function () {
    const confirmed = confirm(
        "Are you sure you want to reset the counter?"
    );

    if (confirmed) {
        chrome.storage.local.set({ sortedCount: 0 });
    }
});
const historyList = document.getElementById("downloadHistory");

function displayHistory() {
    chrome.storage.local.get({
        downloadHistory: []
    }, function (data) {
        historyList.innerHTML = "";

        if (data.downloadHistory.length === 0) {
            const li = document.createElement("li");
            li.textContent = "No downloads yet";
            historyList.appendChild(li);
            return;
        }

        data.downloadHistory.forEach(function (file) {
            const li = document.createElement("li");

            const name = document.createElement("strong");
            name.textContent = file.name;

            const folder = document.createElement("p");
            folder.textContent = "Folder: " + file.folder;

            const date = document.createElement("small");
            date.textContent = file.date;

            li.appendChild(name);
            li.appendChild(folder);
            li.appendChild(date);

            historyList.appendChild(li);
        });
    });
}

displayHistory();

chrome.storage.onChanged.addListener(function (changes, area) {
    if (area === "local" && changes.downloadHistory) {
        displayHistory();
    }
});
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

clearHistoryBtn.addEventListener("click", function () {
    const confirmed = confirm(
        "Are you sure you want to clear download history?"
    );

    if (confirmed) {
        chrome.storage.local.set({
            downloadHistory: []
        });
    }
});
const categoryCheckboxes = document.querySelectorAll(
    '.categories input[type="checkbox"]'
);

const saveCategoriesBtn = document.getElementById(
    "saveCategoriesBtn"
);

const allCategories = Array.from(categoryCheckboxes)
    .map(checkbox => checkbox.value);

chrome.storage.local.get({
    enabledCategories: allCategories
}, function (data) {
    categoryCheckboxes.forEach(function (checkbox) {
        checkbox.checked = data.enabledCategories.includes(
            checkbox.value
        );
    });
});

saveCategoriesBtn.addEventListener("click", function () {
    const selectedCategories = Array.from(categoryCheckboxes)
        .filter(checkbox => checkbox.checked)
        .map(checkbox => checkbox.value);

    chrome.storage.local.set({
        enabledCategories: selectedCategories
    }, function () {
        saveCategoriesBtn.textContent = "Preferences Saved!";

        setTimeout(function () {
            saveCategoriesBtn.textContent = "Save Preferences";
        }, 2000);
    });
});
const folderInputs = {
    Images: document.getElementById("imagesFolder"),
    Documents: document.getElementById("documentsFolder"),
    Videos: document.getElementById("videosFolder"),
    Music: document.getElementById("musicFolder"),
    Archives: document.getElementById("archivesFolder")
};

const saveFoldersBtn = document.getElementById("saveFoldersBtn");

chrome.storage.local.get({
    customFolders: {}
}, function (data) {
    Object.keys(folderInputs).forEach(function (category) {
        folderInputs[category].value =
            data.customFolders[category] || category;
    });
});

saveFoldersBtn.addEventListener("click", function () {
    const customFolders = {};

    for (const category of Object.keys(folderInputs)) {
        const name = folderInputs[category].value.trim() || category;

        if (
            /[<>:"/\\|?*\x00-\x1F]/.test(name) ||
             /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\.|$)/i.test(name)
            
        ) {
            alert("Invalid folder name: " + name);
            return;
        }

        customFolders[category] = name;
    }

    chrome.storage.local.set({ customFolders }, function () {
        saveFoldersBtn.textContent = "Folder Names Saved!";

        setTimeout(function () {
            saveFoldersBtn.textContent = "Save Folder Names";
        }, 2000);
    });
});
const dateSorting = document.getElementById("dateSorting");
const saveDateBtn = document.getElementById("saveDateBtn");

chrome.storage.local.get({
    dateSortingEnabled: false
}, function (data) {
    dateSorting.checked = data.dateSortingEnabled;
});

saveDateBtn.addEventListener("click", function () {
    chrome.storage.local.set({
        dateSortingEnabled: dateSorting.checked
    }, function () {
        saveDateBtn.textContent = "Settings Saved!";

        setTimeout(function () {
            saveDateBtn.textContent = "Save Date Settings";
        }, 2000);
    });
});
const ruleExtension = document.getElementById("ruleExtension");
const ruleFolder = document.getElementById("ruleFolder");
const addRuleBtn = document.getElementById("addRuleBtn");
const rulesList = document.getElementById("rulesList");

function displayRules() {
    chrome.storage.local.get({
        customRules: []
    }, function (data) {

        rulesList.innerHTML = "";

        if (data.customRules.length === 0) {
            const li = document.createElement("li");
            li.textContent = "No custom rules added";
            rulesList.appendChild(li);
            return;
        }

        data.customRules.forEach(function (rule) {
            const li = document.createElement("li");

            const text = document.createElement("p");
            text.textContent =
                "." + rule.extension + " → " + rule.folder;

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete Rule";

            deleteBtn.addEventListener("click", function () {
                deleteRule(rule.extension);
            });

            li.appendChild(text);
            li.appendChild(deleteBtn);
            rulesList.appendChild(li);
        });
    });
}

addRuleBtn.addEventListener("click", function () {

    const extension = ruleExtension.value
        .trim()
        .replace(/^\./, "")
        .toLowerCase();

    const folder = ruleFolder.value.trim();

    if (!/^[a-z0-9]+$/.test(extension)) {
        alert("Please enter a valid file extension.");
        return;
    }

    if (
        !folder ||
        /[<>:"/\\|?*\x00-\x1F]/.test(folder) ||
        folder.endsWith(".") ||
        /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\.|$)/i.test(folder)
    ) {
        alert("Please enter a valid folder name.");
        return;
    }

    chrome.storage.local.get({
        customRules: []
    }, function (data) {

        const rules = data.customRules.filter(
            rule => rule.extension !== extension
        );

        rules.push({
            extension: extension,
            folder: folder
        });

        chrome.storage.local.set({
            customRules: rules
        }, function () {
            ruleExtension.value = "";
            ruleFolder.value = "";
            displayRules();
        });
    });
});

function deleteRule(extension) {
    chrome.storage.local.get({
        customRules: []
    }, function (data) {

        const updatedRules = data.customRules.filter(
            rule => rule.extension !== extension
        );

        chrome.storage.local.set({
            customRules: updatedRules
        }, displayRules);
    });
}

displayRules();