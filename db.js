 // Fetch the JSON data from the separate file. This is crucial for separating data from logic.
fetch('db.json')
    .then(response => {
        // Check if the network response was successful (required for fetch API)
        if (!response.ok) {
            // Log an error if the JSON file cannot be loaded, which happens without a server
            console.error('Failed to load data.json. Ensure you are running a local web server.');
            // Return an empty structure to prevent the app from crashing
            return { services: [], users: [], categories: [] };
        }
        return response.json();
    })
    .then(apiData => {
        // --- DOM Element References ---
        const servicesContainer = document.getElementById('services-container');
        const categoryFilter = document.getElementById('category-filter');
        const searchInput = document.getElementById('search-input');
        const noServicesMessage = document.getElementById('no-services-message');
        const addServiceForm = document.getElementById('add-service-form');
        const contactPopup = document.getElementById('contact-popup');
        const closePopupBtn = document.getElementById('close-popup');
        const providerNameEl = document.getElementById('provider-name');
        const providerPhoneEl = document.getElementById('provider-phone');

        // --- Helper Functions ---

        /**
         * Populates the category filter dropdown using data from the JSON file.
         */
        const populateCategories = () => {
            apiData.categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.id;
                option.textContent = category.name;
                categoryFilter.appendChild(option);
            });
        };

        /**
         * Finds the provider's name and phone number using their ID.
         * @param {string} providerId The ID of the user providing the service.
         * @returns {{name: string, phone: string}} The provider's contact info.
         */
        const getProviderInfo = (providerId) => {
            const user = apiData.users.find(u => u.id === providerId);
            return user ? { name: user.name, phone: user.phone } : { name: 'Unknown Provider', phone: 'N/A' };
        };

        // Make showContactDetails globally accessible by attaching it to the window object
        // This is necessary because it is called directly from the onclick attribute in the HTML string
        window.showContactDetails = (serviceId) => {
            const service = apiData.services.find(s => s.id === serviceId);
            if (service) {
                const providerInfo = getProviderInfo(service.providerId);
                providerNameEl.textContent = providerInfo.name;
                providerPhoneEl.textContent = providerInfo.phone;
                contactPopup.style.display = 'flex';
            }
        };
        
        /**
         * Generates the HTML string for a single service card.
         * @param {object} service The service data object.
         * @returns {string} The HTML string for the service card.
         */
        const renderServiceCard = (service) => {
            const providerInfo = getProviderInfo(service.providerId);
            // The onclick handler is defined here, calling the globally available showContactDetails
            const card = `
                <div class="bg-gray-800 p-6 rounded-2xl shadow-lg cursor-pointer hover:bg-gray-700 transition-colors" onclick="showContactDetails('${service.id}')">
                    <h2 class="text-xl font-bold mb-2 text-emerald-400">${service.title}</h2>
                    <p class="text-sm text-gray-400 mb-4">${service.description}</p>
                    <div class="flex justify-between items-center text-sm text-gray-400">
                        <span>
                            <span class="font-semibold text-white">Provider:</span> ${providerInfo.name}
                        </span>
                        <span class="bg-gray-700 px-3 py-1 rounded-full text-xs">
                            ${service.price.amount} ${service.price.currency}
                        </span>
                    </div>
                </div>
            `;
            return card;
        };

        /**
         * Filters the services based on search input and category filter, then renders the results.
         */
        const renderServices = () => {
            const selectedCategory = categoryFilter.value;
            const searchTerm = searchInput.value.toLowerCase();

            const filteredServices = apiData.services.filter(service => {
                const matchesCategory = selectedCategory === 'all' || service.categoryId === selectedCategory;
                const matchesSearch = service.title.toLowerCase().includes(searchTerm) || service.description.toLowerCase().includes(searchTerm);
                return matchesCategory && matchesSearch;
            });

            // Update the HTML content of the container
            servicesContainer.innerHTML = filteredServices.map(renderServiceCard).join('');

            // Show/hide the "no services" message
            if (filteredServices.length === 0) {
                noServicesMessage.classList.remove('hidden');
            } else {
                noServicesMessage.classList.add('hidden');
            }
        };

        // --- Event Listeners ---

        // Listener for the application form submission
        addServiceForm.addEventListener('submit', (e) => {
            e.preventDefault(); 

            // Get values from the form inputs
            const newName = document.getElementById('name').value;
            const newPhone = document.getElementById('phone').value;
            const newService = document.getElementById('service').value;
            const newPrice = document.getElementById('price-amount').value;
            
            // Generate temporary unique IDs
            const newUserId = `user_${Date.now()}`;
            const newServiceId = `service_${Date.now()}`;

            // Add new user and service to the data structure
            apiData.users.push({
                "id": newUserId,
                "name": newName,
                "phone": newPhone
            });

            apiData.services.push({
                "id": newServiceId,
                "categoryId": "category_1", 
                "title": newService,
                "description": `New service provided by ${newName}.`,
                "providerId": newUserId,
                "price": { "amount": newPrice, "currency": "Ksh" }
            });

            // Re-render to display the newly added service
            renderServices();

            // Clear the form fields for next submission
            addServiceForm.reset();
        });
        
        // Listener to close the pop-up via the 'X' button
        closePopupBtn.addEventListener('click', () => {
            contactPopup.style.display = 'none';
        });

        // Listener to close the pop-up when clicking the dark background overlay
        contactPopup.addEventListener('click', (e) => {
            if (e.target.id === 'contact-popup') {
                contactPopup.style.display = 'none';
            }
        });

        // Listeners for search and filter changes
        categoryFilter.addEventListener('change', renderServices);
        searchInput.addEventListener('input', renderServices);

        // --- Initialization ---
        populateCategories();
        renderServices();
    });
