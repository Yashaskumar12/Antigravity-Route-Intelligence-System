const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper function to generate random routes with realistic coordinates
function generateRoutes(source, destination, transportMode = 'car') {
  // Comprehensive database of Indian cities and towns with real coordinates
  const cityCoordinates = {
    // Major metros
    'bengaluru': { lat: 12.9716, lng: 77.5946 },
    'bangalore': { lat: 12.9716, lng: 77.5946 },
    'mumbai': { lat: 19.0760, lng: 72.8777 },
    'delhi': { lat: 28.7041, lng: 77.1025 },
    'hyderabad': { lat: 17.3850, lng: 78.4867 },
    'kolkata': { lat: 22.5726, lng: 88.3639 },
    'chennai': { lat: 13.0827, lng: 80.2707 },
    'pune': { lat: 18.5204, lng: 73.8567 },
    'ahmedabad': { lat: 23.0225, lng: 72.5714 },
    'jaipur': { lat: 26.9124, lng: 75.7873 },
    
    // Karnataka
    'mysore': { lat: 12.2958, lng: 76.6394 },
    'mangalore': { lat: 12.8691, lng: 74.8735 },
    'belagavi': { lat: 15.8497, lng: 74.4977 },
    'hubli': { lat: 15.3647, lng: 75.1240 },
    'belgaum': { lat: 15.8497, lng: 74.4977 },
    'davangere': { lat: 14.4644, lng: 75.9228 },
    'shimoga': { lat: 13.9299, lng: 75.5681 },
    'tumkur': { lat: 13.2173, lng: 77.1144 },
    'kolar': { lat: 13.1347, lng: 78.1267 },
    'chickballapur': { lat: 13.2248, lng: 77.4744 },
    'hindupuram': { lat: 13.1905, lng: 77.6347 },
    'kurnool': { lat: 15.8281, lng: 78.8343 },
    'raichur': { lat: 15.7942, lng: 77.3576 },
    
    // Andhra Pradesh
    'visakhapatnam': { lat: 17.6869, lng: 83.2185 },
    'vijayawada': { lat: 16.5062, lng: 80.6480 },
    'tirupati': { lat: 13.1939, lng: 79.8965 },
    'nellore': { lat: 14.4426, lng: 79.9864 },
    'guntur': { lat: 16.3067, lng: 80.4365 },
    'warangal': { lat: 17.9689, lng: 79.5941 },
    'kakinada': { lat: 16.9891, lng: 82.2475 },
    
    // Tamil Nadu
    'salem': { lat: 11.6643, lng: 78.1460 },
    'coimbatore': { lat: 11.0081, lng: 76.9875 },
    'madurai': { lat: 9.9252, lng: 78.1198 },
    'tirunelveli': { lat: 8.7139, lng: 77.7567 },
    'vellore': { lat: 12.9689, lng: 79.1288 },
    'thanjavur': { lat: 10.7870, lng: 79.1378 },
    'trichy': { lat: 10.7905, lng: 78.7047 },
    
    // Telangana
    'nizamabad': { lat: 19.2760, lng: 78.0940 },
    'khammam': { lat: 17.2690, lng: 80.6437 },
    
    // Maharashtra
    'nagpur': { lat: 21.1458, lng: 79.0882 },
    'aurangabad': { lat: 19.8762, lng: 75.3433 },
    'nashik': { lat: 19.9975, lng: 73.7898 },
    'satara': { lat: 17.6753, lng: 73.9249 },
    'kolhapur': { lat: 16.7050, lng: 73.7421 },
    'solapur': { lat: 17.6599, lng: 75.9064 },
    'sangli': { lat: 16.8633, lng: 74.5757 },
    
    // Gujarat
    'surat': { lat: 21.1702, lng: 72.8311 },
    'rajkot': { lat: 22.3039, lng: 70.8022 },
    'vadodara': { lat: 22.3072, lng: 73.1812 },
    'junagadh': { lat: 21.5247, lng: 70.4604 },
    'gandhinagar': { lat: 23.2156, lng: 72.6369 },
    
    // Rajasthan
    'udaipur': { lat: 24.5854, lng: 73.7125 },
    'jodhpur': { lat: 26.2389, lng: 73.0243 },
    'ajmer': { lat: 26.4499, lng: 74.6399 },
    'bikaner': { lat: 28.0229, lng: 71.8237 },
    'kota': { lat: 25.2138, lng: 75.8648 },
    'alwar': { lat: 27.5731, lng: 76.6228 },
    
    // Uttar Pradesh
    'lucknow': { lat: 26.8467, lng: 80.9462 },
    'kanpur': { lat: 26.4499, lng: 80.3319 },
    'agra': { lat: 27.1767, lng: 78.0081 },
    'varanasi': { lat: 25.3176, lng: 82.9739 },
    'allahabad': { lat: 25.4358, lng: 81.8463 },
    'meerut': { lat: 28.9845, lng: 77.7064 },
    'ghaziabad': { lat: 28.6692, lng: 77.4538 },
    
    // Madhya Pradesh
    'indore': { lat: 22.7196, lng: 75.8577 },
    'bhopal': { lat: 23.1815, lng: 79.9864 },
    'jabalpur': { lat: 23.1815, lng: 79.9864 },
    'ujjain': { lat: 23.1801, lng: 75.7762 },
    'gwalior': { lat: 26.2389, lng: 78.1640 },
    
    // Haryana
    'faridabad': { lat: 28.4089, lng: 77.3178 },
    'gurgaon': { lat: 28.4595, lng: 77.0266 },
    'hisar': { lat: 29.1724, lng: 75.7339 },
    'rohtak': { lat: 28.8986, lng: 76.5631 },
    
    // Himachal Pradesh
    'shimla': { lat: 31.7724, lng: 77.1025 },
    'mandi': { lat: 32.2401, lng: 76.9271 },
    'kullu': { lat: 32.2437, lng: 77.1080 },
    
    // Punjab
    'chandigarh': { lat: 30.7333, lng: 76.7794 },
    'punjab': { lat: 30.7333, lng: 76.7794 },
    'amritsar': { lat: 31.6340, lng: 74.8723 },
    'ludhiana': { lat: 30.9010, lng: 75.8573 },
    'jullundur': { lat: 31.7961, lng: 75.3436 },
    'patiala': { lat: 30.3398, lng: 76.3869 },
    
    // Jammu & Kashmir
    'srinagar': { lat: 34.0837, lng: 74.7973 },
    'jammu': { lat: 32.7266, lng: 74.8570 },
    'leh': { lat: 34.1526, lng: 77.5770 },
    
    // Goa
    'panaji': { lat: 15.4909, lng: 73.8278 },
    'margao': { lat: 15.2993, lng: 73.9337 },
    
    // Kerala
    'kochi': { lat: 9.9312, lng: 76.2673 },
    'thiruvananthapuram': { lat: 8.5241, lng: 76.9366 },
    'kozhikode': { lat: 11.2588, lng: 75.7804 },
    'kottayam': { lat: 9.5941, lng: 76.5214 },
    'thrissur': { lat: 10.5276, lng: 76.2144 },
    
    // West Bengal
    'darjeeling': { lat: 27.0410, lng: 88.2663 },
    'siliguri': { lat: 26.5124, lng: 88.4096 },
    
    // Odisha
    'bhubaneswar': { lat: 20.2961, lng: 85.8245 },
    'cuttack': { lat: 20.4625, lng: 85.8830 },
    'rourkela': { lat: 21.9046, lng: 84.8949 },
  };

  // Get coordinates - case insensitive, trim whitespace
  let sourceCoord = cityCoordinates[source.toLowerCase().trim()];
  let destCoord = cityCoordinates[destination.toLowerCase().trim()];
  
  // If city not found, return error
  if (!sourceCoord || !destCoord) {
    return null; // Signal error to caller
  }
  
  // Calculate distance for realistic time
  const latDiff = destCoord.lat - sourceCoord.lat;
  const lngDiff = destCoord.lng - sourceCoord.lng;
  const distance = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff) * 111; // Rough km conversion
  
  // Calculate scale offset based on distance (larger distances = larger offsets for visibility)
  const offsetScale = Math.max(Math.abs(latDiff), Math.abs(lngDiff)) * 0.15;
  
  // Transport mode configurations (speed multiplier - lower = faster)
  const modeConfig = {
    'car': { speedMult: 1.0, name: '🚗 Car' },
    'train': { speedMult: 0.7, name: '🚂 Train' },
    'flight': { speedMult: 0.25, name: '✈️ Flight' }
  };
  
  const mode = modeConfig[transportMode.toLowerCase()] || modeConfig['car'];
  
  const routes = [
    {
      id: 1,
      name: 'Route 1 - Highway (Fastest)',
      mode: mode.name,
      distance: distance,
      time: Math.round(distance * 0.6 * mode.speedMult + 10),
      traffic: Math.floor(Math.random() * 3) + 6,
      risk: 10,  // HIGHEST RISK - Fast but at highest risk level
      coordinates: [
        { lat: sourceCoord.lat, lng: sourceCoord.lng },
        { lat: sourceCoord.lat + latDiff * 0.3 + offsetScale, lng: sourceCoord.lng + lngDiff * 0.3 + offsetScale },
        { lat: sourceCoord.lat + latDiff * 0.7 + offsetScale * 0.9, lng: sourceCoord.lng + lngDiff * 0.7 + offsetScale * 0.9 },
        { lat: destCoord.lat, lng: destCoord.lng }
      ]
    },
    {
      id: 2,
      name: 'Route 2 - City Core (Safest)',
      mode: mode.name,
      distance: distance,
      time: Math.round(distance * 1.2 * mode.speedMult + 15),
      traffic: Math.floor(Math.random() * 3) + 7,
      risk: 1,  // LOWEST RISK - Safe and reliable
      coordinates: [
        { lat: sourceCoord.lat, lng: sourceCoord.lng },
        { lat: sourceCoord.lat + latDiff * 0.3 - offsetScale, lng: sourceCoord.lng + lngDiff * 0.3 - offsetScale },
        { lat: sourceCoord.lat + latDiff * 0.7 - offsetScale * 0.9, lng: sourceCoord.lng + lngDiff * 0.7 - offsetScale * 0.9 },
        { lat: destCoord.lat, lng: destCoord.lng }
      ]
    },
    {
      id: 3,
      name: 'Route 3 - Suburban Bypass (Best Balance)',
      mode: mode.name,
      distance: distance,
      time: Math.round(distance * 0.85 * mode.speedMult + 12),
      traffic: Math.floor(Math.random() * 2) + 4,
      risk: 5,  // MEDIUM RISK - Balanced
      coordinates: [
        { lat: sourceCoord.lat, lng: sourceCoord.lng },
        { lat: sourceCoord.lat + latDiff * 0.4 - offsetScale * 0.7, lng: sourceCoord.lng + lngDiff * 0.4 + offsetScale * 0.7 },
        { lat: sourceCoord.lat + latDiff * 0.6 + offsetScale * 0.5, lng: sourceCoord.lng + lngDiff * 0.6 - offsetScale * 0.5 },
        { lat: destCoord.lat, lng: destCoord.lng }
      ]
    }
  ];

  return routes;
}

// API endpoint: Get routes
app.get('/api/routes', (req, res) => {
  const { source = 'Source', destination = 'Destination', antigravity = false, mode = 'car' } = req.query;

  // Validate input
  if (!source || !destination || source.toLowerCase() === 'source' || destination.toLowerCase() === 'destination') {
    return res.json({ error: 'Please provide both source and destination cities' });
  }

  // Generate routes with transport mode
  const routes = generateRoutes(source, destination, mode);

  // Check if cities were found
  if (!routes) {
    return res.json({ 
      error: `❌ City not found. Please verify the spelling of "${source}" and "${destination}". The system supports 100+ Indian cities and towns.`,
      suggestion: 'Try cities like: Bengaluru, Mumbai, Delhi, Hyderabad, Pune, Kolkata, Chennai, Jaipur, Mysore, Coimbatore, Srinagar, Kochi, etc.'
    });
  }

  // Get source and destination coordinates from the generated routes
  const sourceCoord = routes[0].coordinates[0];
  const destCoord = routes[0].coordinates[routes[0].coordinates.length - 1];

  // Calculate scores - SAFETY ABSOLUTLEY PRIMARY
  // With risk values (Route 1:10, Route 2:1, Route 3:5), we prioritize Route 2's safety
  routes.forEach(route => {
    if (antigravity === 'true') {
      // Antigravity mode: MAXIMUM SAFETY - Risk dominates completely
      // Time: 3% | Traffic: 2% | Risk: 95%
      route.score = (0.03 * route.time) + (0.02 * route.traffic) + (0.95 * route.risk);
    } else {
      // Standard mode: SAFETY IS EVERYTHING
      // Time: 5% | Traffic: 5% | Risk: 90%
      route.score = (0.05 * route.time) + (0.05 * route.traffic) + (0.90 * route.risk);
    }
    route.score = parseFloat(route.score.toFixed(2));
  });

  // Find best route (lowest score)
  const bestRoute = routes.reduce((min, route) => route.score < min.score ? route : min);

  // Determine reason
  let reason = '';
  if (bestRoute.id === 1) {
    reason = 'Selected for its speed with acceptable risk levels.';
  } else if (bestRoute.id === 2) {
    reason = 'Selected as the safest option for a careful journey.';
  } else {
    reason = 'Selected for the best balance between time, traffic, and safety.';
  }

  if (antigravity === 'true') {
    reason = `[ANTIGRAVITY ACTIVE] ${reason} Maximum safety prioritized.`;
  }

  res.json({
    source,
    destination,
    transport_mode: mode,
    source_coord: sourceCoord,
    dest_coord: destCoord,
    antigravity_mode: antigravity === 'true',
    routes,
    best_route_id: bestRoute.id,
    reason,
    center: { lat: 12.9716, lng: 77.5946 }
  });
});

// Home route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🚀 Antigravity Route Intelligence API running on http://127.0.0.1:${PORT}`);
  console.log(`📍 Open your browser: http://127.0.0.1:${PORT}`);
  console.log(`\nAvailable endpoints:`);
  console.log(`  GET /api/routes?source=A&destination=B&antigravity=false`);
});
