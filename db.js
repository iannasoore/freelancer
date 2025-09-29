 // Function to handle potential fetch errors and parse JSON
async function fetchData(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            console.error(`Failed to load ${url}. Status: ${response.status}`);
            return { services: [], users: [], categories: [] };
        }
        return await response.json();
    } catch (error) {
        console.error(`Network error or issue fetching ${url}:`, error);
        return { services: [], users: [], categories: [] };
    }
}

// Main application logic, wrapped in an async IIFE
(async () => {
    const apiData = await fetchData('db.json');

    // Helper for getting elements
    const D = id => document.getElementById(id);

    // --- DOM Element References ---
    const servicesContainer = D('services-container');
    const noServicesMessage = D('no-services-message');
    const addServiceForm = D('add-service-form');
    const contactPopup = D('contact-popup');
    const closePopupBtn = D('close-popup');
    const providerNameEl = D('provider-name');
    const providerPhoneEl = D('provider-phone');

    // Finds the provider's name and phone number using their ID.
    const getProviderInfo = (providerId) => {
        const user = apiData.users.find(u => u.id === providerId);
        return user ? { name: user.name, phone: user.phone } : { name: 'Unknown Provider', phone: 'N/A' };
    };

    // Make showContactDetails globally accessible
    window.showContactDetails = (serviceId) => {
        const service = apiData.services.find(s => s.id === serviceId);
        if (service) {
            const providerInfo = getProviderInfo(service.providerId);
            providerNameEl.textContent = providerInfo.name;
            providerPhoneEl.textContent = providerInfo.phone;
            contactPopup.style.display = 'flex';
        }
    };

    // Generates the HTML string for a single service card.
    const renderServiceCard = (service) => {
        const providerInfo = getProviderInfo(service.providerId);
        // Category name is no longer needed in the card if filtering is removed,
        // but if you want to display it, you'd need the getCategoryName helper.
        // For maximum shortening, I'm omitting category display in the card.

        return `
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
    };

    // Renders all services (no filtering applied)
    const renderServices = () => {
        // No filtering logic needed here, just map all services
        servicesContainer.innerHTML = apiData.services.map(renderServiceCard).join('');
        noServicesMessage.classList.toggle('hidden', apiData.services.length > 0);
    };

    // --- Event Listeners ---

    addServiceForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const newName = D('name').value;
        const newPhone = D('phone').value;
        const newServiceTitle = D('service').value;
        const newPriceAmount = D('price-amount').value;

        const newUserId = `user_${Date.now()}`;
        const newServiceId = `service_${Date.now()}`;

        apiData.users.push({
            "id": newUserId,
            "name": newName,
            "phone": newPhone
        });

        apiData.services.push({
            "id": newServiceId,
            "categoryId": "category_1", // categoryId is still stored, but not used for display/filtering
            "title": newServiceTitle,
            "description": `New service provided by ${newName}.`,
            "providerId": newUserId,
            "price": { "amount": newPriceAmount, "currency": "Ksh" }
        });

        renderServices();
        addServiceForm.reset();
    });

    closePopupBtn.addEventListener('click', () => contactPopup.style.display = 'none');
    contactPopup.addEventListener('click', (e) => {
        if (e.target.id === 'contact-popup') {
            contactPopup.style.display = 'none';
        }
    });

    // Removed event listeners for categoryFilter and searchInput

    // --- Initialization ---
    // populateCategories() is no longer needed
    renderServices();
})();