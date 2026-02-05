// Load the administrative hierarchy data
let adminData = {};

async function loadAdminData() {
    const response = await fetch('data/uganda-admin-hierarchy.json');
    adminData = await response.json();
    populateRegions();
}

function populateRegions() {
    const regionSelect = document.getElementById('region');
    regionSelect.innerHTML = '<option value="">Select Region</option>';
    for (const region in adminData) {
        const option = document.createElement('option');
        option.value = region;
        option.textContent = region;
        regionSelect.appendChild(option);
    }
}

// Set up event listeners for the dropdowns
document.getElementById('region').addEventListener('change', function(e) {
    const region = e.target.value;
    if (region) {
        populateDistricts(region);
    } else {
        resetDropdown('district');
    }
});

// Similarly for district -> county, county -> subcounty, etc.

function populateDistricts(region) {
    const districtSelect = document.getElementById('district');
    const districts = adminData[region] ? Object.keys(adminData[region]) : [];
    districtSelect.innerHTML = '<option value="">Select District</option>';
    districts.forEach(district => {
        const option = document.createElement('option');
        option.value = district;
        option.textContent = district;
        districtSelect.appendChild(option);
    });
    districtSelect.disabled = false;
    resetDropdown('county');
}

// ... Implement similar functions for county, subcounty, parish, village

function resetDropdown(level) {
    const select = document.getElementById(level);
    select.innerHTML = `<option value="">Select ${level.charAt(0).toUpperCase() + level.slice(1)}</option>`;
    select.disabled = true;
    // Reset downstream dropdowns
    const levels = ['district', 'county', 'subcounty', 'parish', 'village'];
    const index = levels.indexOf(level);
    for (let i = index + 1; i < levels.length; i++) {
        resetDropdown(levels[i]);
    }
}

// Map initialization
const map = L.map('map').setView([1.3733, 32.2903], 7);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

let currentBoundaryLayer = null;

// Fetch boundary from Overpass API
document.getElementById('fetch-boundary').addEventListener('click', async function() {
    const selectedRegion = document.getElementById('region').value;
    const selectedDistrict = document.getElementById('district').value;
    // ... get other selected levels

    // For now, we query for the district (admin_level=4 in Uganda)
    const query = `
        [out:json][timeout:90];
        relation["boundary"="administrative"]["admin_level"="4"]["name"="${selectedDistrict}"];
        out geom;
    `;
    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        if (data.elements.length > 0) {
            const geometry = data.elements[0].geometry;
            const coordinates = geometry.map(point => [point.lat, point.lon]);
            if (currentBoundaryLayer) {
                map.removeLayer(currentBoundaryLayer);
            }
            currentBoundaryLayer = L.polygon(coordinates, {color: 'blue'}).addTo(map);
            map.fitBounds(currentBoundaryLayer.getBounds());
            // Display the boundary data in the data panel
            document.getElementById('boundary-data').textContent = JSON.stringify(data.elements[0], null, 2);
        } else {
            alert('No boundary found for the selected administrative unit.');
        }
    } catch (error) {
        console.error('Error fetching boundary:', error);
        alert('Error fetching boundary data.');
    }
});

// Download data
document.getElementById('download-data').addEventListener('click', function() {
    const selectedHierarchy = {
        region: document.getElementById('region').value,
        district: document.getElementById('district').value,
        // ... other levels
    };
    const boundaryData = document.getElementById('boundary-data').textContent;

    const dataToDownload = {
        hierarchy: selectedHierarchy,
        boundary: boundaryData ? JSON.parse(boundaryData) : null
    };

    const blob = new Blob([JSON.stringify(dataToDownload, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `uganda_admin_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
});

// Reset
document.getElementById('reset').addEventListener('click', function() {
    document.getElementById('region').value = '';
    resetDropdown('district');
    if (currentBoundaryLayer) {
        map.removeLayer(currentBoundaryLayer);
        currentBoundaryLayer = null;
    }
    document.getElementById('boundary-data').textContent = 'Select an administrative unit and click "Fetch Boundary" to see data.';
});

// Load the admin data on page load
loadAdminData();