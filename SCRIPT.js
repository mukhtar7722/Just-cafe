// Global Variables
let currentChatMessages = [
    {
        type: 'bot',
        content: 'Hello! Welcome to <strong>Just Café</strong> ☕<br>I\'m here to help you with any questions about our café, menu, opening hours, location, or anything else.<br>If I don\'t have the answer, I\'ll gladly connect you with our team via <strong>WhatsApp</strong> or phone.<br>How can I help you today?'
    }
];

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize mobile menu toggle
    initMobileMenu();
    
    // Initialize chat widget if it exists on the page
    if (document.getElementById('chat-messages')) {
        initChatWidget();
    }
    
    // Initialize menu page if it exists
    if (document.getElementById('menu-items-container')) {
        initMenuPage();
    }
    
    // Initialize hours page if it exists
    if (document.getElementById('hours-container')) {
        initHoursPage();
    }
    
    // Initialize admin panel if it exists
    if (document.getElementById('admin-content')) {
        initAdminPanel();
    }
});

// Mobile Menu Toggle
function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close menu when clicking on a link
        const navLinks = document.querySelectorAll('.nav-menu a');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
}

// Chat Widget Functions
function initChatWidget() {
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');
    const sendButton = document.getElementById('send-button');
    const quickQuestionBtns = document.querySelectorAll('.quick-question-btn');
    
    // Load saved chat messages from localStorage
    const savedChat = localStorage.getItem('justCafeChat');
    if (savedChat) {
        currentChatMessages = JSON.parse(savedChat);
    }
    
    // Display initial chat messages
    renderChatMessages();
    
    // Send button click event
    sendButton.addEventListener('click', sendMessage);
    
    // Enter key press in input field
    chatInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // Quick question buttons
    quickQuestionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const question = this.getAttribute('data-question');
            addUserMessage(question);
            processUserQuestion(question);
            chatInput.focus();
        });
    });
    
    // Function to send message
    function sendMessage() {
        const message = chatInput.value.trim();
        if (message) {
            addUserMessage(message);
            processUserQuestion(message);
            chatInput.value = '';
        }
    }
    
    // Function to add user message to chat
    function addUserMessage(message) {
        currentChatMessages.push({
            type: 'user',
            content: message
        });
        
        // Save to localStorage
        localStorage.setItem('justCafeChat', JSON.stringify(currentChatMessages));
        
        renderChatMessages();
    }
    
    // Function to add bot message to chat
    function addBotMessage(message) {
        currentChatMessages.push({
            type: 'bot',
            content: message
        });
        
        // Save to localStorage
        localStorage.setItem('justCafeChat', JSON.stringify(currentChatMessages));
        
        renderChatMessages();
    }
    
    // Function to render all chat messages
    function renderChatMessages() {
        chatMessages.innerHTML = '';
        
        currentChatMessages.forEach(msg => {
            const messageDiv = document.createElement('div');
            messageDiv.className = msg.type === 'user' ? 'message user-message' : 'message bot-message';
            messageDiv.innerHTML = msg.content;
            chatMessages.appendChild(messageDiv);
        });
        
        // Scroll to bottom of chat
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    // Function to clear chat history
    function clearChatHistory() {
        currentChatMessages = [
            {
                type: 'bot',
                content: 'Hello! Welcome to <strong>Just Café</strong> ☕<br>I\'m here to help you with any questions about our café, menu, opening hours, location, or anything else.<br>If I don\'t have the answer, I\'ll gladly connect you with our team via <strong>WhatsApp</strong> or phone.<br>How can I help you today?'
            }
        ];
        
        localStorage.setItem('justCafeChat', JSON.stringify(currentChatMessages));
        renderChatMessages();
    }
    
    // Add clear chat button functionality
    const clearChatBtn = document.getElementById('clear-chat');
    if (clearChatBtn) {
        clearChatBtn.addEventListener('click', clearChatHistory);
    }
}

// AI Receptionist Logic
function processUserQuestion(question) {
    // Convert to lowercase for easier matching
    const q = question.toLowerCase().trim();
    let response = '';
    
    // Common questions and responses
    if (q.includes('open now') || q.includes('are you open')) {
        // Get current time and day
        const now = new Date();
        const day = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
        const hour = now.getHours();
        const minute = now.getMinutes();
        const currentTime = hour + minute/60;
        
        // Fetch opening hours from JSON
        fetch('opening-hours.json')
            .then(response => response.json())
            .then(data => {
                const today = data.days.find(d => d.dayIndex === day);
                
                if (today) {
                    if (today.closed) {
                        addBotMessage(`We're closed today (${today.day}). We'll be open again ${today.nextOpen}.`);
                    } else {
                        const openTime = parseTime(today.open);
                        const closeTime = parseTime(today.close);
                        
                        if (currentTime >= openTime && currentTime <= closeTime) {
                            addBotMessage(`Yes! We're open right now. We're open today (${today.day}) from ${today.open} to ${today.close}. Come visit us!`);
                        } else if (currentTime < openTime) {
                            addBotMessage(`We're not open yet. We open today (${today.day}) at ${today.open}. See you soon!`);
                        } else {
                            addBotMessage(`We're closed now. We were open today from ${today.open} to ${today.close}. We'll be open again tomorrow at ${data.days[(day + 1) % 7].open}.`);
                        }
                    }
                } else {
                    addBotMessage(`I'm not sure about our current opening status. Please check our <a href="hours.html">Working Hours</a> page or contact us directly on WhatsApp at +250791747777 for the most accurate information.`);
                }
            })
            .catch(error => {
                addBotMessage(`I'm having trouble checking our opening hours. Please check our <a href="hours.html">Working Hours</a> page or contact us on WhatsApp at +250791747777.`);
            });
        
        return;
    }
    
    if (q.includes('deliver') || q.includes('delivery')) {
        response = "At the moment, we only offer dine-in and takeaway. We don't provide delivery services. You're welcome to visit us anytime for a delicious coffee or snack!";
        addBotMessage(response);
        return;
    }
    
    if (q.includes('where are you') || q.includes('location') || q.includes('address')) {
        response = "We're located in Kigali, Rwanda. You can find us easily using Google Maps or contact us on WhatsApp at +250791747777 for specific directions.";
        addBotMessage(response);
        return;
    }
    
    if (q.includes('menu') || q.includes('what do you serve') || q.includes('food') || q.includes('drink')) {
        response = "Our menu includes a variety of coffees, drinks, snacks, and desserts. You can check our full menu on our <a href='menu.html'>Menu page</a>. Some popular items include espresso, cappuccino, pastries, and cakes.";
        addBotMessage(response);
        return;
    }
    
    if (q.includes('contact') || q.includes('phone') || q.includes('number') || q.includes('email') || q.includes('whatsapp')) {
        response = "You can contact us at:<br><strong>Phone/WhatsApp:</strong> +250791747777<br><strong>Email:</strong> mukhtarrwantarindwa@gmail.com<br>We're available to answer your questions!";
        addBotMessage(response);
        return;
    }
    
    if (q.includes('hours') || q.includes('opening') || q.includes('closing') || q.includes('close')) {
        response = "Our opening hours vary by day. You can check our detailed schedule on our <a href='hours.html'>Working Hours page</a>. Generally, we're open every day except for some holidays.";
        addBotMessage(response);
        return;
    }
    
    if (q.includes('about') || q.includes('story') || q.includes('ambience')) {
        response = "Just Café is a cozy, casual coffee and food café in Kigali. We focus on quality coffee, delicious snacks, and creating a warm, friendly atmosphere. You can learn more on our <a href='about.html'>About Us page</a>.";
        addBotMessage(response);
        return;
    }
    
    if (q.includes('payment') || q.includes('pay') || q.includes('card') || q.includes('cash')) {
        response = "We accept cash payments. Currently, we don't offer online payment options. Payment is made in person when you visit.";
        addBotMessage(response);
        return;
    }
    
    if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
        response = "Hello! Welcome to Just Café! How can I help you today?";
        addBotMessage(response);
        return;
    }
    
    if (q.includes('thank') || q.includes('thanks')) {
        response = "You're welcome! Let me know if there's anything else I can help you with.";
        addBotMessage(response);
        return;
    }
    
    if (q.includes('bye') || q.includes('goodbye')) {
        response = "Goodbye! Hope to see you soon at Just Café!";
        addBotMessage(response);
        return;
    }
    
    // Default response for unknown questions
    setTimeout(() => {
        response = "I'm not sure about that. For more specific information, please contact us directly on WhatsApp at +250791747777 or call us at +250791747777. Our team will be happy to help!<br><br>Let me know if there's anything else I can help you with.";
        addBotMessage(response);
    }, 1000);
}

// Helper function to parse time strings like "8:00 AM"
function parseTime(timeStr) {
    const [time, modifier] = timeStr.split(' ');
    let [hours, minutes] = time.split(':');
    
    hours = parseInt(hours);
    minutes = parseInt(minutes || 0);
    
    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;
    
    return hours + minutes/60;
}

// Menu Page Functions
function initMenuPage() {
    const categoryBtns = document.querySelectorAll('.category-btn');
    const menuItemsContainer = document.getElementById('menu-items-container');
    
    // Load menu items from JSON
    fetch('menu-items.json')
        .then(response => response.json())
        .then(data => {
            // Store menu items globally
            window.menuItems = data.items;
            
            // Display all items initially
            displayMenuItems(window.menuItems);
            
            // Add event listeners to category buttons
            categoryBtns.forEach(btn => {
                btn.addEventListener('click', function() {
                    // Update active button
                    categoryBtns.forEach(b => b.classList.remove('active'));
                    this.classList.add('active');
                    
                    // Filter items by category
                    const category = this.getAttribute('data-category');
                    
                    if (category === 'all') {
                        displayMenuItems(window.menuItems);
                    } else {
                        const filteredItems = window.menuItems.filter(item => 
                            item.category.toLowerCase() === category.toLowerCase()
                        );
                        displayMenuItems(filteredItems);
                    }
                });
            });
        })
        .catch(error => {
            console.error('Error loading menu items:', error);
            menuItemsContainer.innerHTML = '<p class="error">Unable to load menu. Please try again later.</p>';
        });
}

function displayMenuItems(items) {
    const menuItemsContainer = document.getElementById('menu-items-container');
    
    if (!items || items.length === 0) {
        menuItemsContainer.innerHTML = '<p class="no-items">No menu items found in this category.</p>';
        return;
    }
    
    let html = '';
    
    items.forEach(item => {
        html += `
            <div class="menu-item">
                <div class="menu-item-content">
                    <div class="menu-item-header">
                        <h3>${item.name}</h3>
                        <span class="menu-item-price">${item.price} RWF</span>
                    </div>
                    <p class="menu-item-desc">${item.description}</p>
                    <span class="menu-item-category">${item.category}</span>
                </div>
            </div>
        `;
    });
    
    menuItemsContainer.innerHTML = html;
}

// Hours Page Functions
function initHoursPage() {
    const hoursContainer = document.getElementById('hours-container');
    
    // Load opening hours from JSON
    fetch('opening-hours.json')
        .then(response => response.json())
        .then(data => {
            let html = `
                <div class="hours-list">
            `;
            
            data.days.forEach(day => {
                if (day.closed) {
                    html += `
                        <div class="hour-item">
                            <span class="hour-day">${day.day}</span>
                            <span class="hour-time">Closed</span>
                        </div>
                    `;
                } else {
                    html += `
                        <div class="hour-item">
                            <span class="hour-day">${day.day}</span>
                            <span class="hour-time">${day.open} - ${day.close}</span>
                        </div>
                    `;
                }
            });
            
            html += `
                </div>
            `;
            
            if (data.specialHours) {
                html += `
                    <div class="special-hours">
                        <h3>Special Hours</h3>
                        <p>${data.specialHours}</p>
                    </div>
                `;
            }
            
            hoursContainer.innerHTML = html;
        })
        .catch(error => {
            console.error('Error loading opening hours:', error);
            hoursContainer.innerHTML = '<p class="error">Unable to load opening hours. Please try again later.</p>';
        });
}

// Admin Panel Functions
function initAdminPanel() {
    const tabButtons = document.querySelectorAll('.admin-tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Tab switching functionality
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Update active tab button
            tabButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Show selected tab content
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === tabId) {
                    content.classList.add('active');
                }
            });
            
            // Load data for the selected tab
            if (tabId === 'menu-tab') {
                loadMenuForEditing();
            } else if (tabId === 'hours-tab') {
                loadHoursForEditing();
            }
        });
    });
    
    // Initialize menu editor
    initMenuEditor();
    
    // Initialize hours editor
    initHoursEditor();
}

function initMenuEditor() {
    const addMenuItemBtn = document.getElementById('add-menu-item');
    const saveMenuBtn = document.getElementById('save-menu');
    
    if (addMenuItemBtn) {
        addMenuItemBtn.addEventListener('click', addMenuItemEditor);
    }
    
    if (saveMenuBtn) {
        saveMenuBtn.addEventListener('click', saveMenuItems);
    }
    
    // Load menu items for editing
    loadMenuForEditing();
}

function loadMenuForEditing() {
    fetch('menu-items.json')
        .then(response => response.json())
        .then(data => {
            const menuItemsList = document.getElementById('menu-items-list');
            
            if (!menuItemsList) return;
            
            // Clear existing items
            menuItemsList.innerHTML = '';
            
            // Add each menu item as an editable form
            data.items.forEach((item, index) => {
                const itemHtml = `
                    <div class="menu-item-editor" data-index="${index}">
                        <div class="form-group">
                            <label for="item-name-${index}">Item Name</label>
                            <input type="text" id="item-name-${index}" class="form-control" value="${item.name}">
                        </div>
                        <div class="form-group">
                            <label for="item-price-${index}">Price (RWF)</label>
                            <input type="text" id="item-price-${index}" class="form-control" value="${item.price}">
                        </div>
                        <div class="form-group">
                            <label for="item-category-${index}">Category</label>
                            <select id="item-category-${index}" class="form-control">
                                <option value="Coffee" ${item.category === 'Coffee' ? 'selected' : ''}>Coffee</option>
                                <option value="Drinks" ${item.category === 'Drinks' ? 'selected' : ''}>Drinks</option>
                                <option value="Snacks" ${item.category === 'Snacks' ? 'selected' : ''}>Snacks</option>
                                <option value="Desserts" ${item.category === 'Desserts' ? 'selected' : ''}>Desserts</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="item-desc-${index}">Description</label>
                            <textarea id="item-desc-${index}" class="form-control">${item.description}</textarea>
                        </div>
                        <button type="button" class="btn btn-secondary remove-menu-item" data-index="${index}">Remove Item</button>
                    </div>
                `;
                
                menuItemsList.innerHTML += itemHtml;
            });
            
            // Add event listeners to remove buttons
            document.querySelectorAll('.remove-menu-item').forEach(button => {
                button.addEventListener('click', function() {
                    const index = this.getAttribute('data-index');
                    removeMenuItem(index);
                });
            });
        })
        .catch(error => {
            console.error('Error loading menu for editing:', error);
        });
}

function addMenuItemEditor() {
    const menuItemsList = document.getElementById('menu-items-list');
    const newIndex = document.querySelectorAll('.menu-item-editor').length;
    
    const itemHtml = `
        <div class="menu-item-editor" data-index="new-${newIndex}">
            <div class="form-group">
                <label for="item-name-new-${newIndex}">Item Name</label>
                <input type="text" id="item-name-new-${newIndex}" class="form-control" placeholder="Enter item name">
            </div>
            <div class="form-group">
                <label for="item-price-new-${newIndex}">Price (RWF)</label>
                <input type="text" id="item-price-new-${newIndex}" class="form-control" placeholder="Enter price">
            </div>
            <div class="form-group">
                <label for="item-category-new-${newIndex}">Category</label>
                <select id="item-category-new-${newIndex}" class="form-control">
                    <option value="Coffee">Coffee</option>
                    <option value="Drinks">Drinks</option>
                    <option value="Snacks">Snacks</option>
                    <option value="Desserts">Desserts</option>
                </select>
            </div>
            <div class="form-group">
                <label for="item-desc-new-${newIndex}">Description</label>
                <textarea id="item-desc-new-${newIndex}" class="form-control" placeholder="Enter description"></textarea>
            </div>
            <button type="button" class="btn btn-secondary remove-menu-item" data-index="new-${newIndex}">Remove Item</button>
        </div>
    `;
    
    menuItemsList.innerHTML += itemHtml;
    
    // Add event listener to the new remove button
    const newButton = menuItemsList.querySelector(`button[data-index="new-${newIndex}"]`);
    newButton.addEventListener('click', function() {
        const index = this.getAttribute('data-index');
        removeMenuItem(index);
    });
}

function removeMenuItem(index) {
    const itemEditor = document.querySelector(`.menu-item-editor[data-index="${index}"]`);
    if (itemEditor) {
        itemEditor.remove();
    }
}

function saveMenuItems() {
    const itemEditors = document.querySelectorAll('.menu-item-editor');
    const menuItems = [];
    
    itemEditors.forEach(editor => {
        const index = editor.getAttribute('data-index');
        const isNew = index.startsWith('new-');
        
        const name = document.getElementById(`item-name-${index}`).value;
        const price = document.getElementById(`item-price-${index}`).value;
        const category = document.getElementById(`item-category-${index}`).value;
        const description = document.getElementById(`item-desc-${index}`).value;
        
        if (name && price && category && description) {
            menuItems.push({
                name,
                price,
                category,
                description
            });
        }
    });
    
    // Create updated menu data
    const updatedMenu = {
        lastUpdated: new Date().toISOString(),
        items: menuItems
    };
    
    // In a real application, you would send this to a server
    // For this demo, we'll just show a success message
    alert('Menu saved successfully! (Demo mode - changes not persisted to server)');
    
    // In a real implementation, you would do something like:
    // fetch('save-menu.php', {
    //     method: 'POST',
    //     headers: {
    //         'Content-Type': 'application/json',
    //     },
    //     body: JSON.stringify(updatedMenu)
    // })
    // .then(response => response.json())
    // .then(data => {
    //     alert('Menu saved successfully!');
    // })
    // .catch(error => {
    //     alert('Error saving menu: ' + error);
    // });
}

function initHoursEditor() {
    const saveHoursBtn = document.getElementById('save-hours');
    
    if (saveHoursBtn) {
        saveHoursBtn.addEventListener('click', saveOpeningHours);
    }
    
    // Load hours for editing
    loadHoursForEditing();
}

function loadHoursForEditing() {
    fetch('opening-hours.json')
        .then(response => response.json())
        .then(data => {
            // Create form for each day
            const hoursForm = document.getElementById('hours-form');
            
            if (!hoursForm) return;
            
            let html = '';
            
            data.days.forEach((day, index) => {
                html += `
                    <div class="form-group">
                        <label for="day-${index}">${day.day}</label>
                        <div class="hours-input-group">
                            <div style="display: flex; gap: 10px; align-items: center;">
                                <div>
                                    <input type="checkbox" id="closed-${index}" ${day.closed ? 'checked' : ''} onchange="toggleHoursInput(${index})">
                                    <label for="closed-${index}" style="display: inline; margin-left: 5px;">Closed</label>
                                </div>
                                <div style="flex: 1; display: ${day.closed ? 'none' : 'flex'}; gap: 10px;" id="hours-input-${index}">
                                    <input type="text" id="open-${index}" class="form-control" value="${day.open || ''}" placeholder="9:00 AM">
                                    <span>to</span>
                                    <input type="text" id="close-${index}" class="form-control" value="${day.close || ''}" placeholder="6:00 PM">
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
            
            // Special hours field
            html += `
                <div class="form-group">
                    <label for="special-hours">Special Hours Note</label>
                    <textarea id="special-hours" class="form-control" placeholder="E.g., Closed on public holidays">${data.specialHours || ''}</textarea>
                </div>
            `;
            
            hoursForm.innerHTML = html;
        })
        .catch(error => {
            console.error('Error loading hours for editing:', error);
        });
}

// Global function for toggling hours input (needs to be accessible from inline onclick)
window.toggleHoursInput = function(index) {
    const closedCheckbox = document.getElementById(`closed-${index}`);
    const hoursInput = document.getElementById(`hours-input-${index}`);
    
    if (closedCheckbox.checked) {
        hoursInput.style.display = 'none';
    } else {
        hoursInput.style.display = 'flex';
    }
};

function saveOpeningHours() {
    const days = [
        { day: 'Monday', dayIndex: 1 },
        { day: 'Tuesday', dayIndex: 2 },
        { day: 'Wednesday', dayIndex: 3 },
        { day: 'Thursday', dayIndex: 4 },
        { day: 'Friday', dayIndex: 5 },
        { day: 'Saturday', dayIndex: 6 },
        { day: 'Sunday', dayIndex: 0 }
    ];
    
    const updatedDays = [];
    
    days.forEach((day, index) => {
        const closed = document.getElementById(`closed-${index}`).checked;
        const open = document.getElementById(`open-${index}`).value;
        const close = document.getElementById(`close-${index}`).value;
        
        updatedDays.push({
            ...day,
            closed,
            open: closed ? '' : open,
            close: closed ? '' : close
        });
    });
    
    const specialHours = document.getElementById('special-hours').value;
    
    // Create updated hours data
    const updatedHours = {
        lastUpdated: new Date().toISOString(),
        days: updatedDays,
        specialHours: specialHours || null
    };
    
    // In a real application, you would send this to a server
    // For this demo, we'll just show a success message
    alert('Opening hours saved successfully! (Demo mode - changes not persisted to server)');
}