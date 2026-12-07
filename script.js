
/* =====================================
   DESCENDERS GUIDE
   WEBSITE INTERACTIONS
===================================== */

// STORAGE

const STORAGE_KEY = "descendersGuideData";

function loadData() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
            owned: [],
            wanted: [],
            outfits: []
        };
    } catch {
        return {
            owned: [],
            wanted: [],
            outfits: []
        };
    }
}

let userData = loadData();

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
}


// COSMETIC DATABASE
// Actual game items will be added here once verified.
// Each item needs a name, category and image.

const cosmetics = [];


// PAGE ELEMENTS

const database = document.querySelector(".database-placeholder");
const customiser = document.querySelector(".customiser-preview");
const collection = document.querySelector(".collection-box");


// CATEGORY OPTIONS

const categories = [
    "All",
    "Helmets",
    "Tops",
    "Bottoms",
    "Gloves",
    "Shoes",
    "Accessories"
];

let selectedCategory = "All";
let searchTerm = "";


// DATABASE INTERFACE

function buildDatabase() {

    if (!database) return;

    database.innerHTML = `
        <div class="database-interface">

            <div class="database-controls">
                <input
                    type="text"
                    id="cosmetic-search"
                    placeholder="Search cosmetics..."
                >

                <div class="category-filters" id="category-filters">
                    ${categories.map(category => `
                        <button
                            class="category-button ${
                                category === selectedCategory ? "active" : ""
                            }"
                            data-category="${category}"
                        >
                            ${category}
                        </button>
                    `).join("")}
                </div>
            </div>

            <div class="cosmetic-grid" id="cosmetic-grid"></div>

        </div>
    `;

    document.querySelector("#cosmetic-search")
        .addEventListener("input", event => {
            searchTerm = event.target.value.toLowerCase();
            renderCosmetics();
        });

    document.querySelector("#category-filters")
        .addEventListener("click", event => {

            const button = event.target.closest("[data-category]");

            if (!button) return;

            selectedCategory = button.dataset.category;

            document.querySelectorAll(".category-button")
                .forEach(item => {
                    item.classList.toggle(
                        "active",
                        item.dataset.category === selectedCategory
                    );
                });

            renderCosmetics();
        });

    renderCosmetics();
}


// DISPLAY COSMETICS

function renderCosmetics() {

    const grid = document.querySelector("#cosmetic-grid");

    if (!grid) return;

    const filtered = cosmetics.filter(item => {

        const matchesCategory =
            selectedCategory === "All" ||
            item.category === selectedCategory;

        const matchesSearch =
            item.name.toLowerCase().includes(searchTerm);

        return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {

        grid.innerHTML = `
            <div class="empty-state">
                <div class="placeholder-icon">◈</div>
                <h3>YOUR NEXT ITEM STARTS HERE.</h3>
                <p>
                    No cosmetics have been added to this
                    category yet. Verified in-game items
                    will appear here as the database grows.
                </p>
            </div>
        `;

        return;
    }

    grid.innerHTML = filtered.map(item => {

        const isOwned = userData.owned.includes(item.id);
        const isWanted = userData.wanted.includes(item.id);

        return `
            <article class="cosmetic-card">

                <img src="${item.image}" alt="${item.name}">

                <h3>${item.name}</h3>
                <p>${item.category}</p>

                <button
                    onclick="toggleItem('${item.id}', 'owned')"
                    class="${isOwned ? "selected" : ""}"
                >
                    ${isOwned ? "✓ OWNED" : "MARK OWNED"}
                </button>

                <button
                    onclick="toggleItem('${item.id}', 'wanted')"
                    class="${isWanted ? "selected" : ""}"
                >
                    ${isWanted ? "✓ WANTED" : "ADD TO WISHLIST"}
                </button>

                <button onclick="selectForRider('${item.id}')">
                    ADD TO RIDER
                </button>

            </article>
        `;
    }).join("");
}


// OWNED AND WISHLIST TRACKING

function toggleItem(id, type) {

    const list = userData[type];

    const index = list.indexOf(id);

    if (index >= 0) {
        list.splice(index, 1);
    } else {
        list.push(id);
    }

    // An owned item no longer needs to be on the wishlist.
    if (type === "owned" && list.includes(id)) {
        userData.wanted =
            userData.wanted.filter(item => item !== id);
    }

    if (type === "wanted" && list.includes(id)) {
        userData.owned =
            userData.owned.filter(item => item !== id);
    }

    saveData();
    renderCosmetics();
    updateCollection();
}


// RIDER CUSTOMISER

const riderSlots = [
    "Helmets",
    "Tops",
    "Bottoms",
    "Gloves",
    "Shoes",
    "Accessories"
];

let currentOutfit = {};

function buildCustomiser() {

    if (!customiser) return;

    customiser.innerHTML = `
        <div class="rider-creator">

            <div class="rider-display">
                <div class="preview-circle"></div>
                <h3>YOUR RIDER</h3>
                <p>YOUR DREAM LOADOUT</p>
            </div>

            <div class="rider-slots">

                <h3>YOUR EQUIPMENT</h3>

                ${riderSlots.map(slot => `
                    <div class="rider-slot">
                        <span>${slot}</span>
                        <strong id="slot-${slot}">
                            Not selected
                        </strong>
                        <button
                            onclick="browseCategory('${slot}')"
                        >
                            CHOOSE +
                        </button>
                    </div>
                `).join("")}

                <button
                    class="save-outfit-button"
                    onclick="saveOutfit()"
                >
                    SAVE OUTFIT
                </button>

            </div>

        </div>

        <div class="saved-outfits">
            <h3>SAVED OUTFITS</h3>
            <div id="saved-outfits-list"></div>
        </div>
    `;

    renderSavedOutfits();
}


// SELECT AN ITEM FOR YOUR RIDER

function selectForRider(id) {

    const item = cosmetics.find(cosmetic => cosmetic.id === id);

    if (!item) return;

    currentOutfit[item.category] = item.id;

    updateRider();
    document.querySelector("#customiser").scrollIntoView({
        behavior: "smooth"
    });
}


function updateRider() {

    riderSlots.forEach(slot => {

        const selectedId = currentOutfit[slot];

        const selectedItem = cosmetics.find(
            item => item.id === selectedId
        );

        const element = document.querySelector(`#slot-${slot}`);

        if (element) {
            element.textContent = selectedItem
                ? selectedItem.name
                : "Not selected";
        }
    });
}


// BROWSE A CATEGORY FROM THE RIDER CREATOR

function browseCategory(category) {

    selectedCategory = category;

    document.querySelector("#database").scrollIntoView({
        behavior: "smooth"
    });

    renderCosmetics();

    document.querySelectorAll(".category-button")
        .forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.category === category
            );
        });
}


// SAVE OUTFITS

function saveOutfit() {

    if (Object.keys(currentOutfit).length === 0) {
        alert("Choose some cosmetics before saving your outfit.");
        return;
    }

    const name = prompt("What would you like to name your outfit?");

    if (!name || !name.trim()) return;

    userData.outfits.push({
        id: Date.now(),
        name: name.trim(),
        items: { ...currentOutfit }
    });

    saveData();
    renderSavedOutfits();

    alert("Your outfit has been saved!");
}


// DISPLAY SAVED OUTFITS

function renderSavedOutfits() {

    const list = document.querySelector("#saved-outfits-list");

    if (!list) return;

    if (userData.outfits.length === 0) {
        list.innerHTML = "<p>No saved outfits yet.</p>";
        return;
    }

    list.innerHTML = userData.outfits.map(outfit => `
        <div class="saved-outfit">
            <strong>${escapeHTML(outfit.name)}</strong>
            <button onclick="loadOutfit(${outfit.id})">
                LOAD OUTFIT
            </button>
            <button onclick="deleteOutfit(${outfit.id})">
                DELETE
            </button>
        </div>
    `).join("");
}


function loadOutfit(id) {

    const outfit = userData.outfits.find(item => item.id === id);

    if (!outfit) return;

    currentOutfit = { ...outfit.items };

    updateRider();

    document.querySelector("#customiser").scrollIntoView({
        behavior: "smooth"
    });
}


function deleteOutfit(id) {

    userData.outfits =
        userData.outfits.filter(item => item.id !== id);

    saveData();
    renderSavedOutfits();
}


// COLLECTION PROGRESS

function updateCollection() {

    const ownedCount = document.querySelector(
        ".collection-box h3"
    );

    const collectionDescription = document.querySelector(
        ".collection-box p"
    );

    const progressLabel = document.querySelector(
        ".collection-progress span"
    );

    const progressFill = document.querySelector(
        ".progress-fill"
    );

    const progressFooter = document.querySelector(
        ".collection-progress span:last-child"
    );

    if (!ownedCount || !collectionDescription) return;

    ownedCount.textContent = "YOUR COLLECTION";

    collectionDescription.textContent =
        `${userData.owned.length} cosmetics owned · ` +
        `${userData.wanted.length} cosmetics wanted · ` +
        `${userData.outfits.length} saved outfits`;

    if (progressLabel) {
        progressLabel.textContent =
            `${userData.owned.length} ITEMS OWNED`;
    }

    if (progressFill) {
        const total = cosmetics.length;

        const percentage = total
            ? Math.min(100, userData.owned.length / total * 100)
            : 0;

        progressFill.style.width = percentage + "%";
    }

    if (progressFooter) {
        progressFooter.textContent =
            cosmetics.length
                ? `${Math.round(userData.owned.length / cosmetics.length * 100)}% COLLECTED`
                : "COLLECTION DATABASE IN PROGRESS";
    }
}


// BASIC TEXT PROTECTION

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// START WEBSITE

document.addEventListener("DOMContentLoaded", () => {

    buildDatabase();
    buildCustomiser();
    updateCollection();

    console.log("Descenders Guide successfully loaded.");
});
