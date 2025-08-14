import json
from flask import Flask, jsonify, request, render_template
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # This will allow the frontend to make requests to the backend

MENU_FILE = 'menu.json'

def load_menu():
    """Loads the menu from the JSON file."""
    try:
        with open(MENU_FILE, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return []

def save_menu(menu):
    """Saves the menu to the JSON file."""
    with open(MENU_FILE, 'w') as f:
        json.dump(menu, f, indent=2)

@app.route('/')
def index():
    """Serves the main HTML page."""
    return render_template('index.html')

@app.route('/api/menu', methods=['GET'])
def get_menu():
    """Returns the entire menu."""
    menu = load_menu()
    return jsonify(menu)

@app.route('/api/menu', methods=['POST'])
def add_menu_item():
    """Adds a new item to the menu."""
    new_item = request.json
    menu = load_menu()

    # Generate a new ID
    if menu:
        new_id = max(item['id'] for item in menu) + 1
    else:
        new_id = 1
    new_item['id'] = new_id

    menu.append(new_item)
    save_menu(menu)
    return jsonify(new_item), 201

@app.route('/api/menu/<int:item_id>', methods=['PUT'])
def update_menu_item(item_id):
    """Updates an existing menu item."""
    menu = load_menu()
    item_to_update = next((item for item in menu if item['id'] == item_id), None)

    if item_to_update is None:
        return jsonify({'error': 'Item not found'}), 404

    update_data = request.json
    item_to_update.update(update_data)

    save_menu(menu)
    return jsonify(item_to_update)

@app.route('/api/menu/<int:item_id>', methods=['DELETE'])
def delete_menu_item(item_id):
    """Deletes a menu item."""
    menu = load_menu()
    menu_after_delete = [item for item in menu if item['id'] != item_id]

    if len(menu) == len(menu_after_delete):
        return jsonify({'error': 'Item not found'}), 404

    save_menu(menu_after_delete)
    return '', 204

if __name__ == '__main__':
    app.run(debug=True, port=5000)
