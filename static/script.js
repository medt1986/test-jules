const API_URL = 'http://127.0.0.1:5000/api/menu';

const menuForm = document.getElementById('menu-form');
const menuItemsContainer = document.getElementById('menu-items');
const itemIdInput = document.getElementById('item-id');
const nameInput = document.getElementById('name');
const descriptionInput = document.getElementById('description');
const priceInput = document.getElementById('price');
const categoryInput = document.getElementById('category');
const clearButton = document.getElementById('btn-clear');

// --- Functions ---

/**
 * Fetches menu items from the API and displays them.
 */
const getMenuItems = async () => {
    try {
        const response = await fetch(API_URL);
        const items = await response.json();

        menuItemsContainer.innerHTML = ''; // Clear current items

        items.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.classList.add('menu-item');
            itemElement.innerHTML = `
                <div>
                    <strong>${item.name}</strong> (${item.category}) - ${item.price.toFixed(2)} €
                    <p>${item.description}</p>
                </div>
                <div>
                    <button class="btn-edit" onclick="editItem(${item.id})">Modifier</button>
                    <button class="btn-delete" onclick="deleteItem(${item.id})">Supprimer</button>
                </div>
            `;
            menuItemsContainer.appendChild(itemElement);
        });
    } catch (error) {
        console.error('Error fetching menu items:', error);
    }
};

/**
 * Populates the form with the data of the item to be edited.
 */
const editItem = async (id) => {
    try {
        const response = await fetch(`${API_URL}`);
        const items = await response.json();
        const item = items.find(i => i.id === id);

        if (item) {
            itemIdInput.value = item.id;
            nameInput.value = item.name;
            descriptionInput.value = item.description;
            priceInput.value = item.price;
            categoryInput.value = item.category;
            window.scrollTo(0, 0); // Scroll to top to see the form
        }
    } catch (error) {
        console.error('Error fetching item for edit:', error);
    }
};

/**
 * Deletes an item from the menu.
 */
const deleteItem = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce plat ?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
        });

        if (response.ok) {
            getMenuItems(); // Refresh the list
        } else {
            console.error('Error deleting item');
        }
    } catch (error) {
        console.error('Error deleting item:', error);
    }
};

/**
 * Clears the form fields.
 */
const clearForm = () => {
    itemIdInput.value = '';
    menuForm.reset();
};

// --- Event Listeners ---

/**
 * Handles form submission for creating or updating an item.
 */
menuForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = itemIdInput.value;
    const itemData = {
        name: nameInput.value,
        description: descriptionInput.value,
        price: parseFloat(priceInput.value),
        category: categoryInput.value,
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id}` : API_URL;

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(itemData),
        });

        if (response.ok) {
            clearForm();
            getMenuItems(); // Refresh the list
        } else {
            console.error('Error saving item');
        }
    } catch (error) {
        console.error('Error saving item:', error);
    }
});

clearButton.addEventListener('click', clearForm);

// Initial load
document.addEventListener('DOMContentLoaded', getMenuItems);
