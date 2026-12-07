
/* =========================================
   DESCENDERS GUIDE — MAIN JAVASCRIPT
========================================= */

/*
   Add verified Descenders cosmetics to this
   array when we have their correct names and
   categories. Do not add invented items.
*/

const cosmetics = [];

/* =========================================
   DATA AND STORAGE
========================================= */

const STORAGE_KEYS = {
    owned: "descenders-owned",
    wanted: "descenders-wanted",
    outfits: "descenders-outfits"
};

function loadStorage(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        return fallback;
    }
}

function saveStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

let ownedItems = loadStorage(STORAGE_KEYS.owned, []);
let wantedItems = loadStorage(STORAGE_KEYS.wanted, []);
let savedOutfits = loadStorage(STORAGE_KEYS.outfits, []);

let currentOutfit = {
    bikes: null,
    helmets: null,
    goggles: null,
    shirts: null,
    bottoms: null,
    handlebar: null,
    "rear-wheel": null,
    hats: null
};

let activeSlot = null;

/* =========================================
   HELPERS
========================================= */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function getSlotCategory(slot) {
    const categories = {
        bikes: "Bikes",
        helmets: "Helmets",
        goggles: "Goggles",
        shirts: "Shirts",
        bottoms: "Bottoms",
        handlebar: "Handlebar",
        "rear-wheel": "Rear Wheel",
        hats: "Hats"
    };

    return categories[slot];
}

function getCosmetic(id) {
    return cosmetics.find(item => String(item.id) === String(id));
}

function getItemName(id) {
    const item = getCosmetic(id);
    return item ? item.name : "Nothing selected";
}

/* =========================================
   COLLECTION STATISTICS
========================================= */

function updateStats() {
    const ownedCount = document.getElementById("owned-count");
    const wantedCount = document.getElementById("wanted-count");
    const totalCount = document.getElementById("total-count");

    const progressText = document.getElementById("progress-text");
    const progressBar = document.getElementById("progress-bar");

    const total = cosmetics.length;
    const owned = ownedItems.length;
    const wanted = wantedItems.length;

    const percentage = total > 0
        ? Math.round((owned / total) * 100)
        : 0;

    ownedCount.textContent = owned;
    wantedCount.textContent = wanted;
    totalCount.textContent = total;

    progressText.textContent = percentage + "%";
    progressBar.style.width = percentage + "%";
}

/* =========================================
   COSMETICS COLLECTION
========================================= */

function renderCosmetics() {
    const grid = document.getElementById("cosmetic-grid");

    const search = document
        .getElementById("cosmetic-search")
        .value.toLowerCase()
        .trim();

    const category = document
        .getElementById("category-filter")
        .value;

    const ownership = document
        .getElementById("ownership-filter")
        .value;

    let filtered = cosmetics.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(search);

        const matchesCategory =
            category === "All" || item.category === category;

        const isOwned = ownedItems.includes(String(item.id));
        const isWanted = wantedItems.includes(String(item.id));

        let matchesOwnership = true;

        if (ownership === "Owned") {
            matchesOwnership = isOwned;
        } else if (ownership === "Wanted") {
            matchesOwnership = isWanted;
        } else if (ownership === "Unowned") {
            matchesOwnership = !isOwned;
        }

        return matchesSearch && matchesCategory && matchesOwnership;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <h3>${cosmetics.length === 0
                    ? "Your collection starts here."
                    : "No cosmetics found."}</h3>
                <p>${cosmetics.length === 0
                    ? "Verified Descenders cosmetics will appear here when added."
                    : "Try changing your search or filters."}</p>
            </div>
        `;

        updateStats();
        return;
    }

    grid.innerHTML = filtered.map(item => {
        const id = String(item.id);
        const isOwned = ownedItems.includes(id);
        const isWanted = wantedItems.includes(id);

        return `
            <article class="cosmetic-card">
                <h3>${escapeHTML(item.name)}</h3>
                <p>${escapeHTML(item.category)}</p>

                <div class="cosmetic-card-actions">
                    <button
                        class="small-button ${isOwned ? "active" : ""}"
                        data-action="owned"
                        data-id="${escapeHTML(id)}">
                        ${isOwned ? "✓ Owned" : "Mark owned"}
                    </button>

                    <button
                        class="small-button ${isWanted ? "active" : ""}"
                        data-action="wanted"
                        data-id="${escapeHTML(id)}">
                        ${isWanted ? "★ Wanted" : "Add to wanted"}
                    </button>
                </div>
            </article>
        `;
    }).join("");

    updateStats();
}

/* =========================================
   OWNED AND WANTED BUTTONS
========================================= */

document.getElementById("cosmetic-grid").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "owned") {
        if (ownedItems.includes(id)) {
            ownedItems = ownedItems.filter(item => item !== id);
        } else {
            ownedItems.push(id);
            wantedItems = wantedItems.filter(item => item !== id);
        }

        saveStorage(STORAGE_KEYS.owned, ownedItems);
        saveStorage(STORAGE_KEYS.wanted, wantedItems);
    }

    if (action === "wanted") {
        if (wantedItems.includes(id)) {
            wantedItems = wantedItems.filter(item => item !== id);
        } else {
            wantedItems.push(id);
        }

        saveStorage(STORAGE_KEYS.wanted, wantedItems);
    }

    renderCosmetics();
});

/* =========================================
   SEARCH AND FILTERS
========================================= */

document.getElementById("cosmetic-search")
    .addEventListener("input", renderCosmetics);

document.getElementById("category-filter")
    .addEventListener("change", renderCosmetics);

document.getElementById("ownership-filter")
    .addEventListener("change", renderCosmetics);

/* =========================================
   EQUIPMENT PICKER
========================================= */

const picker = document.getElementById("equipment-picker");
const pickerTitle = document.getElementById("picker-title");
const pickerItems = document.getElementById("picker-items");
const pickerSearch = document.getElementById("picker-search");

function openPicker(slot) {
    activeSlot = slot;

    const category = getSlotCategory(slot);

    pickerTitle.textContent = "Choose " + category.toLowerCase();

    pickerSearch.value = "";

    renderPickerItems();

    picker.classList.remove("hidden");
    document.body.style.overflow = "hidden";
}

function closePicker() {
    picker.classList.add("hidden");
    document.body.style.overflow = "";
    activeSlot = null;
}

function renderPickerItems() {
    if (!activeSlot) return;

    const category = getSlotCategory(activeSlot);

    const search = pickerSearch.value.toLowerCase().trim();

    const availableItems = cosmetics.filter(item => {
        return item.category === category &&
            item.name.toLowerCase().includes(search);
    });

    let html = `
        <button class="picker-item" data-remove="true">
            <strong>Remove equipment</strong>
            <span>Leave this slot empty</span>
        </button>
    `;

    if (availableItems.length === 0) {
        html += `
            <div class="picker-empty">
                No verified ${escapeHTML(category.toLowerCase())}
                have been added yet.
            </div>
        `;
    } else {
        html += availableItems.map(item => `
            <button
                class="picker-item"
                data-select-id="${escapeHTML(item.id)}">

                <strong>${escapeHTML(item.name)}</strong>
                <span>${escapeHTML(item.category)}</span>
            </button>
        `).join("");
    }

    pickerItems.innerHTML = html;
}

/* Open the correct picker from each Choose button */

document.querySelectorAll(".choose-button").forEach(button => {
    button.addEventListener("click", () => {
        openPicker(button.dataset.slot);
    });
});

/* Search inside the equipment picker */

pickerSearch.addEventListener("input", renderPickerItems);

/* Select or remove equipment */

pickerItems.addEventListener("click", event => {
    const removeButton = event.target.closest("[data-remove]");
    const selectButton = event.target.closest("[data-select-id]");

    if (removeButton) {
        currentOutfit[activeSlot] = null;
        updateRider();
        closePicker();
        return;
    }

    if (selectButton) {
        const id = selectButton.dataset.selectId;

        currentOutfit[activeSlot] = id;

        updateRider();
        closePicker();
    }
});

/* Close controls */

document.getElementById("close-picker")
    .addEventListener("click", closePicker);

picker.addEventListener("click", event => {
    if (event.target === picker) {
        closePicker();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !picker.classList.contains("hidden")) {
        closePicker();
    }
});

/* =========================================
   RIDER PREVIEW
========================================= */

function updateRider() {
    const slots = [
    "bikes",
    "helmets",
    "goggles",
    "shirts",
    "bottoms",
    "handlebar",
    "rear-wheel",
    "hats"
];

    slots.forEach(slot => {
        const display = document.getElementById(slot + "-selected");

        if (display) {
            display.textContent = getItemName(currentOutfit[slot]);
        }
    });

    const preview = document.getElementById("rider-preview");

    const selected = slots
        .filter(slot => currentOutfit[slot])
        .map(slot => {
            return `<p>${escapeHTML(
                getSlotCategory(slot)
            )}: ${escapeHTML(getItemName(currentOutfit[slot]))}</p>`;
        });

    preview.innerHTML = `
        <div class="rider-symbol">🚵</div>
        <p>Your rider outfit</p>
        ${selected.length
            ? selected.join("")
            : "<small>Choose equipment to build your outfit.</small>"}
    `;
}

/* =========================================
   SAVE OUTFITS
========================================= */

document.getElementById("save-outfit").addEventListener("click", () => {
    const nameInput = document.getElementById("outfit-name");
    const name = nameInput.value.trim();

    if (!name) {
        alert("Give your outfit a name first.");
        nameInput.focus();
        return;
    }

    const outfit = {
        id: Date.now().toString(),
        name: name,
        equipment: { ...currentOutfit }
    };

    savedOutfits.push(outfit);

    saveStorage(STORAGE_KEYS.outfits, savedOutfits);

    nameInput.value = "";

    renderSavedOutfits();
    alert("Outfit saved!");
});

function renderSavedOutfits() {
    const container = document.getElementById("saved-outfits");

    if (savedOutfits.length === 0) {
        container.innerHTML = `
            <p class="empty-message">
                Your saved outfits will appear here.
            </p>
        `;
        return;
    }

    container.innerHTML = savedOutfits.map(outfit => {
        const equipmentCount = Object.values(outfit.equipment)
            .filter(Boolean).length;

        return `
            <article class="saved-outfit">
                <h4>${escapeHTML(outfit.name)}</h4>

                <p>${equipmentCount} equipment slots filled</p>

                <div class="saved-outfit-actions">
                    <button
                        class="small-button"
                        data-load="${escapeHTML(outfit.id)}">
                        Load outfit
                    </button>

                    <button
                        class="small-button"
                        data-delete="${escapeHTML(outfit.id)}">
                        Delete
                    </button>
                </div>
            </article>
        `;
    }).join("");
}

/* Load and delete saved outfits */

document.getElementById("saved-outfits").addEventListener("click", event => {
    const loadButton = event.target.closest("[data-load]");
    const deleteButton = event.target.closest("[data-delete]");

    if (loadButton) {
        const outfit = savedOutfits.find(
            item => item.id === loadButton.dataset.load
        );

        if (outfit) {
            currentOutfit = { ...outfit.equipment };
            updateRider();

            document.getElementById("creator").scrollIntoView({
                behavior: "smooth"
            });
        }
    }

    if (deleteButton) {
        const confirmed = confirm("Delete this saved outfit?");

        if (!confirmed) return;

        savedOutfits = savedOutfits.filter(
            item => item.id !== deleteButton.dataset.delete
        );

        saveStorage(STORAGE_KEYS.outfits, savedOutfits);
        renderSavedOutfits();
    }
});

/* =========================================
   INITIALISE WEBSITE
========================================= */

function initialiseWebsite() {
    renderCosmetics();
    renderSavedOutfits();
    updateRider();
}

initialiseWebsite();
