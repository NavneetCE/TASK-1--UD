const apiUrl = "https://jsonplaceholder.typicode.com/users";
const elements = {
container: document.getElementById("user-container"),
search: document.getElementById("search-input"),
filter: document.getElementById("company-filter"),
loading: document.getElementById("loading"),
error: document.getElementById("error-message"),
noResults: document.getElementById("no-results"),
results: document.getElementById("results-info"),
status: document.getElementById("api-status"),
totalUsers: document.getElementById("total-users"),
totalCities: document.getElementById("total-cities"),
totalCompanies: document.getElementById("total-companies")
};
let users = [];
function fetchUsers() {
elements.loading.hidden = false;
elements.error.hidden = true;
fetch(apiUrl)
    .then(response => {
        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        if (!Array.isArray(data)) {
            throw new Error("Invalid API response.");
        }
        users = data.filter(user => user && typeof user === "object");
        updateStats();
        populateCompanies();
        filterUsers();
        setApiStatus("Connected", true);
    })
    .catch(error => {
        console.error("Failed to fetch users:", error);
        elements.error.textContent = "Unable to load users. Please try again.";
        elements.error.hidden = false;
        elements.results.textContent = "Unable to load users.";
        setApiStatus("Connection failed", false);
    })
    .finally(() => {
        elements.loading.hidden = true;
    });
}
function setApiStatus(message, connected) {
elements.status.textContent = message;
elements.status.style.backgroundColor = connected ? "#E5F5EC" : "#FEECEC";
elements.status.style.color = connected ? "#16865D" : "#B42318";
}
function updateStats() {
const cities = new Set(
    users.map(user => user.address?.city).filter(Boolean)
);
const companies = new Set(
    users.map(user => user.company?.name).filter(Boolean)
);
elements.totalUsers.textContent = users.length;
elements.totalCities.textContent = cities.size;
elements.totalCompanies.textContent = companies.size;
}
function populateCompanies() {
const companies = [...new Set(
    users.map(user => user.company?.name).filter(Boolean)
)].sort((a, b) => a.localeCompare(b));
const fragment = document.createDocumentFragment();
const defaultOption = document.createElement("option");
defaultOption.value = "all";
defaultOption.textContent = "All Companies";
fragment.appendChild(defaultOption);
companies.forEach(company => {
    const option = document.createElement("option");
    option.value = company;
    option.textContent = company;
    fragment.appendChild(option);
});
elements.filter.replaceChildren(fragment);
}
function createUserCard(user) {
const name = user.name || "Unknown User";
const email = user.email || "Not available";
const phone = user.phone || "Not available";
const company = user.company?.name || "Not available";
const city = user.address?.city || "Not available";
const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(part => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
const card = document.createElement("article");
card.className = "user-card";
const header = document.createElement("div");
header.className = "user-card-header";
const avatar = document.createElement("div");
avatar.className = "user-avatar";
avatar.textContent = initials;
const info = document.createElement("div");
info.className = "user-info";
const userName = document.createElement("h3");
userName.textContent = name;
const userEmail = document.createElement("p");
userEmail.textContent = email;
info.append(userName, userEmail);
header.append(avatar, info);
const details = document.createElement("div");
details.className = "user-card-details";
const fields = [
    ["PHONE", phone],
    ["COMPANY", company],
    ["CITY", city]
];
fields.forEach(([label, value]) => {
    const item = document.createElement("div");
    item.className = "detail-item";
    const fieldLabel = document.createElement("span");
    fieldLabel.textContent = label;
    const fieldValue = document.createElement("p");
    fieldValue.textContent = value;
    item.append(fieldLabel, fieldValue);
    details.appendChild(item);
});
card.append(header, details);
return card;
}
function displayUsers(filteredUsers) {
const fragment = document.createDocumentFragment();
filteredUsers.forEach(user => {
    fragment.appendChild(createUserCard(user));
});
elements.container.replaceChildren(fragment);
elements.noResults.hidden = filteredUsers.length > 0;
elements.results.textContent =
    `Showing ${filteredUsers.length} of ${users.length} users`;
}
function filterUsers() {
const searchTerm = elements.search.value.trim().toLowerCase();
const selectedCompany = elements.filter.value;
const filteredUsers = users.filter(user => {
    const name = (user.name || "").toLowerCase();
    const email = (user.email || "").toLowerCase();
    const company = user.company?.name || "";
    const matchesSearch =
        name.includes(searchTerm) || email.includes(searchTerm);
    const matchesCompany =
        selectedCompany === "all" || company === selectedCompany;
    return matchesSearch && matchesCompany;
});
displayUsers(filteredUsers);
}
elements.search.addEventListener("input", filterUsers);
elements.filter.addEventListener("change", filterUsers);
fetchUsers();
