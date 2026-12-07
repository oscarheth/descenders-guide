
function browseCategory(category) {
    openEquipmentPicker(category);
}

function openEquipmentPicker(category) {
    const items = cosmetics.filter(item => item.category === category);

    const modal = document.createElement("div");
    modal.id = "equipment-picker";
    modal.className = "equipment-picker-overlay";

    modal.innerHTML = `
        <div class="equipment-picker-panel">
            <div class="picker-header">
                <div>
                    <p class="eyebrow">YOUR EQUIPMENT</p>
                    <h2>${category}</h2>
                </div>
                <button class="picker-close">✕</button>
            </div>

            <div class="picker-items">
                ${
                    items.length === 0
                    ? `
                        <div class="picker-empty">
                            <div class="placeholder-icon">◈</div>
                            <h3>NO ITEMS AVAILABLE YET</h3>
                            <p>
                                Verified ${category.toLowerCase()}
                                cosmetics will appear here once
                                they've been added to the database.
                            </p>
                        </div>
                    `
                    : items.map(item => `
                        <div class="picker-item">
                            <div class="picker-image">
                                ${
                                    item.image
                                    ? `<img src="${item.image}" alt="">`
                                    : "IMAGE COMING SOON"
                                }
                            </div>
                            <h3>${escapeHTML(item.name)}</h3>
                            <button data-select-item="${escapeHTML(item.id)}">
                                SELECT ITEM
                            </button>
                        </div>
                    `).join("")
                }
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener("click", event => {
        if (
            event.target === modal ||
            event.target.closest(".picker-close")
        ) {
            modal.remove();
            return;
        }

        const button = event.target.closest("[data-select-item]");

        if (!button) return;

        const item = cosmetics.find(
            cosmetic => cosmetic.id === button.dataset.selectItem
        );

        if (!item) return;

        currentOutfit[item.category] = item.id;

        updateRider();
        modal.remove();
    });
}
