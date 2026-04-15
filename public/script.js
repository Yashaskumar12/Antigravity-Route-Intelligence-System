// Initialize map
const map = L.map('map').setView([12.9716, 77.5946], 13);

// Add map tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19,
}).addTo(map);

// Route colors for visualization
const routeColors = {
    1: '#3b82f6', // Highway - BLUE (not recommended: fast but risky)
    2: '#10b981', // City - GREEN (best: safe) - will be overridden if not best
    3: '#ef4444'  // Suburban - RED (not recommended)
};

let routePolylines = {}; // Store polylines for each route
let routeMarkers = []; // Store markers for each route
let sourceDestMarkers = []; // Store source and destination label markers
let currentBestRouteId = null;

// Fetch routes from API
async function fetchRoutes() {
    const source = document.getElementById('source').value;
    const destination = document.getElementById('destination').value;
    const antigravity = document.getElementById('antigravity').checked;
    const mode = document.getElementById('transport-mode').value;

    const resultsDiv = document.getElementById('results');
    const loadingDiv = document.getElementById('loading');

    // Validate empty inputs
    if (!source.trim() || !destination.trim()) {
        resultsDiv.innerHTML = `<div style="color: #ef4444; padding: 1rem; background: rgba(239, 68, 68, 0.1); border-radius: 8px; font-size: 0.9rem;">⚠️ Please enter both source and destination cities.</div>`;
        return;
    }

    // Show loading
    resultsDiv.innerHTML = '';
    loadingDiv.style.display = 'flex';

    try {
        const response = await fetch(`/api/routes?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}&antigravity=${antigravity}&mode=${encodeURIComponent(mode)}`);

        if (!response.ok) {
            throw new Error(`HTTP Error ${response.status}`);
        }

        const data = await response.json();
        console.log('📡 API Response:', data);
        
        loadingDiv.style.display = 'none';

        // Check if API returned an error
        if (data.error) {
            resultsDiv.innerHTML = `<div style="color: #ef4444; padding: 1rem; background: rgba(239, 68, 68, 0.1); border-radius: 8px; font-size: 0.9rem;">
                ${data.error}
                ${data.suggestion ? `<br><br><strong>Suggestion:</strong> ${data.suggestion}` : ''}
            </div>`;
            clearMapRoutes();
            return;
        }
        
        // Clear existing routes from map
        clearMapRoutes();

        // Clear results panel completely before rendering new results
        resultsDiv.innerHTML = '';

        // Render results
        renderRoutes(data);
        renderRoutesOnMap(data);
        currentBestRouteId = data.best_route_id;

    } catch (error) {
        loadingDiv.style.display = 'none';
        console.error('❌ Fetch Error:', error);
        resultsDiv.innerHTML = `<div style="color: #ef4444; padding: 1rem; background: rgba(239, 68, 68, 0.1); border-radius: 8px; font-size: 0.9rem;">
            ⚠️ Error fetching routes: ${error.message}
            <br><br>Make sure the server is running on port 3000.
        </div>`;
    }
}

// Clear routes from map
function clearMapRoutes() {
    try {
        // Clear polylines
        Object.values(routePolylines).forEach(polyline => {
            if (map.hasLayer(polyline)) {
                map.removeLayer(polyline);
            }
        });
        
        // Clear all markers
        routeMarkers.forEach(marker => {
            if (map.hasLayer(marker)) {
                map.removeLayer(marker);
            }
        });
        
        // Clear source and destination markers
        sourceDestMarkers.forEach(marker => {
            if (map.hasLayer(marker)) {
                map.removeLayer(marker);
            }
        });
    } catch (e) {
        console.warn('Warning during clear:', e);
    }
    routePolylines = {};
    routeMarkers = [];
    sourceDestMarkers = [];
}

// Render routes in results panel
function renderRoutes(data) {
    const resultsDiv = document.getElementById('results');

    const header = document.createElement('div');
    header.style.marginBottom = '1.5rem';
    header.innerHTML = `
        <h3 style="font-size: 1.1rem; margin-bottom: 0.5rem;">📍 Routes Found</h3>
        <p style="color: #94a3b8; font-size: 0.85rem;"><strong>${data.source}</strong> → <strong>${data.destination}</strong></p>
        <p style="color: #64748b; font-size: 0.8rem; margin-top: 0.3rem;">Mode: <strong>${data.transport_mode.charAt(0).toUpperCase() + data.transport_mode.slice(1)}</strong></p>
    `;
    resultsDiv.appendChild(header);

    data.routes.forEach(route => {
        const isBest = route.id === data.best_route_id;

        // Risk indicator color (FIXED: low risk = safe/green, high risk = danger/red)
        let riskColor = 'safe';
        if (route.risk >= 7) riskColor = 'high-risk';
        else if (route.risk >= 4) riskColor = 'medium-risk';
        
        let riskLabel = '✅ Safe';
        if (route.risk >= 7) riskLabel = '⚠️ High';
        else if (route.risk >= 4) riskLabel = '⚡ Medium';

        // Traffic indicator color
        let trafficColor = 'safe';
        if (route.traffic > 7) trafficColor = 'high-risk';
        else if (route.traffic > 4) trafficColor = 'medium-risk';

        const card = document.createElement('div');
        card.className = `route-card ${isBest ? 'best' : ''}`;
        card.onclick = () => highlightRouteOnMap(route.id);

        let reasonHtml = '';
        if (isBest) {
            reasonHtml = `<div class="route-reason">✨ ${data.reason}</div>`;
        }

        card.innerHTML = `
            <div class="route-header">
                <div class="route-name">${route.name}</div>
                <div class="route-score">Score: ${route.score}</div>
            </div>
            ${reasonHtml}
            <div class="route-metrics">
                <div class="metric">
                    <span class="metric-label">⏱️ Time</span>
                    <span class="metric-value">${route.time} min</span>
                </div>
                <div class="metric">
                    <span class="metric-label">🚗 Traffic</span>
                    <span class="metric-value ${trafficColor}">${route.traffic}/10</span>
                </div>
                <div class="metric">
                    <span class="metric-label">🛡️ Risk</span>
                    <span class="metric-value ${riskColor}">${riskLabel}</span>
                </div>
            </div>
        `;
        resultsDiv.appendChild(card);
    });
}

// Render routes on map
function renderRoutesOnMap(data) {
    // Add source and destination location labels first
    if (data.source_coord && data.dest_coord) {
        console.log('📍 Source:', data.source_coord, 'Destination:', data.dest_coord);
        
        // Source marker with label - BLUE
        const sourceMarker = L.marker(
            [data.source_coord.lat, data.source_coord.lng],
            {
                icon: L.divIcon({
                    html: `<div style="background: #3b82f6; color: white; padding: 8px 14px; border-radius: 20px; font-weight: bold; font-size: 13px; box-shadow: 0 4px 12px rgba(0,0,0,0.4); white-space: nowrap; border: 2px solid white;">📍 FROM: ${data.source}</div>`,
                    iconSize: [180, 36],
                    className: 'source-label',
                    iconAnchor: [90, 18]
                })
            }
        ).addTo(map).bindPopup(`<strong>Source: ${data.source}</strong>`);
        sourceDestMarkers.push(sourceMarker);

        // Destination marker with label - GREEN with LARGER size
        const destMarker = L.marker(
            [data.dest_coord.lat, data.dest_coord.lng],
            {
                icon: L.divIcon({
                    html: `<div style="background: #10b981; color: white; padding: 8px 14px; border-radius: 20px; font-weight: bold; font-size: 13px; box-shadow: 0 4px 12px rgba(0,0,0,0.4); white-space: nowrap; border: 2px solid white;">🎯 TO: ${data.destination}</div>`,
                    iconSize: [180, 36],
                    className: 'dest-label',
                    iconAnchor: [90, 18]
                })
            }
        ).addTo(map).bindPopup(`<strong>Destination: ${data.destination}</strong>`);
        sourceDestMarkers.push(destMarker);
    }

    data.routes.forEach(route => {
        const coordinates = route.coordinates.map(coord => [coord.lat, coord.lng]);
        const isBest = route.id === data.best_route_id;
        
        // Determine color based on best route status
        let routeColor = '#3b82f6';  // Default blue
        if (isBest) {
            routeColor = '#10b981'; // GREEN for best route
        } else if (route.id === 1 || route.id === 3) {
            routeColor = route.id === 1 ? '#3b82f6' : '#ef4444'; // BLUE or RED for non-best
        }
        
        if (isBest) {
            // BEST ROUTE: Triple layer for glow effect with GREEN
            // Layer 1: Thick glow shadow
            L.polyline(coordinates, {
                color: routeColor,
                weight: 20,
                opacity: 0.08,
                dashArray: '0',
                lineCap: 'round',
                lineJoin: 'round'
            }).addTo(map);
            
            // Layer 2: Mid glow
            L.polyline(coordinates, {
                color: routeColor,
                weight: 12,
                opacity: 0.15,
                dashArray: '0',
                lineCap: 'round',
                lineJoin: 'round'
            }).addTo(map);
        }

        // Main polyline for route
        const polylineOptions = {
            color: routeColor,
            weight: isBest ? 8 : 3,
            opacity: isBest ? 1 : 0.4,
            dashArray: isBest ? '0' : '10, 5',
            className: `route-line-${route.id}`,
            lineCap: 'round',
            lineJoin: 'round'
        };

        const polyline = L.polyline(coordinates, polylineOptions).addTo(map);
        routePolylines[route.id] = polyline;

        // Add markers - using waypoint indices from 1 onwards (skip start/end for now, they have labels)
        if (isBest) {
            // BEST ROUTE MARKERS - Large and prominent (GREEN)
            // Intermediate waypoints - Medium markers
            for (let i = 1; i < coordinates.length - 1; i++) {
                const waypointNum = i;
                const waypoint = L.circleMarker(coordinates[i], {
                    radius: 9,
                    fillColor: routeColor,
                    color: '#fff',
                    weight: 2,
                    opacity: 1,
                    fillOpacity: 1
                }).addTo(map).bindPopup(`${route.name}<br>Waypoint ${waypointNum}`);
                routeMarkers.push(waypoint);
            }

        } else {
            // OTHER ROUTES - Smaller and subtle (BLUE or RED)
            // Intermediate waypoints
            for (let i = 1; i < coordinates.length - 1; i++) {
                const waypointNum = i;
                const waypoint = L.circleMarker(coordinates[i], {
                    radius: 3,
                    fillColor: routeColor,
                    color: '#cbd5e1',
                    weight: 1,
                    opacity: 0.4,
                    fillOpacity: 0.3
                }).addTo(map).bindPopup(`${route.name}`);
                routeMarkers.push(waypoint);
            }
        }
    });

    // Fit map bounds to show all routes
    setTimeout(() => {
        const allBounds = L.latLngBounds();
        Object.values(routePolylines).forEach(polyline => {
            allBounds.extend(polyline.getBounds());
        });
        if (allBounds.isValid()) {
            map.fitBounds(allBounds, { padding: [120, 120] });
        }
    }, 100);
}

// Highlight specific route on map
function highlightRouteOnMap(routeId) {
    Object.keys(routePolylines).forEach(id => {
        const polyline = routePolylines[id];
        const isHighlighted = parseInt(id) === routeId;
        
        if (isHighlighted) {
            polyline.setStyle({
                weight: 8,
                opacity: 1,
                dashArray: '0'
            });
            polyline.bringToFront();
        } else {
            polyline.setStyle({
                weight: 2,
                opacity: 0.2,
                dashArray: '10, 5'
            });
        }
    });
}

// Antigravity toggle visual effect
document.getElementById('antigravity').addEventListener('change', (e) => {
    if (e.target.checked) {
        document.body.style.background = 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), #0f172a)';
    } else {
        document.body.style.background = 'linear-gradient(135deg, #0f172a 0%, #1a2847 100%)';
    }
});

// Enter key to search
document.getElementById('source').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') fetchRoutes();
});

document.getElementById('destination').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') fetchRoutes();
});

// Load initial map
console.log('✅ Antigravity Route Intelligence loaded and ready');
