import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const RouteMap = ({ current, pickup, dropoff, coordinates }) => {
    
    const getPositions = () => {
        if (coordinates && coordinates.current && coordinates.pickup && coordinates.dropoff) {
            return [
                coordinates.current,
                coordinates.pickup,
                coordinates.dropoff
            ];
        }
        return [];
    };

    const [positions, setPositions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Comprehensive fallback coordinates for cities worldwide
    const fallbackCoords = {
        // US Cities
        'los angeles': [34.0522, -118.2437],
        'san francisco': [37.7749, -122.4194],
        'seattle': [47.6062, -122.3321],
        'new york': [40.7128, -74.0060],
        'chicago': [41.8781, -87.6298],
        'denver': [39.7392, -104.9903],
        'miami': [25.7617, -80.1918],
        'dallas': [32.7767, -96.7970],
        'phoenix': [33.4484, -112.0740],
        'atlanta': [33.7490, -84.3880],
        'san diego': [32.7157, -117.1611],
        'las vegas': [36.1699, -115.1398],
        'portland': [45.5051, -122.6750],
        'boston': [42.3601, -71.0589],
        'washington': [38.9072, -77.0369],
        'houston': [29.7604, -95.3698],
        'orlando': [28.5383, -81.3792],
        'nashville': [36.1627, -86.7816],
        'st louis': [38.6270, -90.1994],
        'minneapolis': [44.9778, -93.2650],
        'detroit': [42.3314, -83.0458],
        'cleveland': [41.4993, -81.6944],
        'pittsburgh': [40.4406, -79.9959],
        'baltimore': [39.2904, -76.6122],
        'philadelphia': [39.9526, -75.1652],
        'kansas city': [39.0997, -94.5786],
        'indianapolis': [39.7684, -86.1581],
        'columbus': [39.9612, -82.9988],
        'charlotte': [35.2271, -80.8431],
        'jacksonville': [30.3322, -81.6557],
        'memphis': [35.1495, -90.0490],
        'oklahoma city': [35.4676, -97.5164],
        'albuquerque': [35.0853, -106.6056],
        'tucson': [32.2226, -110.9747],
        'fresno': [36.7468, -119.7726],
        'sacramento': [38.5816, -121.4944],
        'oakland': [37.8044, -122.2712],
        'san jose': [37.3382, -121.8863],
        'austin': [30.2672, -97.7431],
        'san antonio': [29.4241, -98.4936],
        'fort worth': [32.7555, -97.3308],
        
        // International Cities
        'london': [51.5074, -0.1278],
        'paris': [48.8566, 2.3522],
        'tokyo': [35.6762, 139.6503],
        'sydney': [-33.8688, 151.2093],
        'berlin': [52.5200, 13.4050],
        'moscow': [55.7558, 37.6173],
        'dubai': [25.2048, 55.2708],
        'singapore': [1.3521, 103.8198],
        'hong kong': [22.3193, 114.1694],
        'mumbai': [19.0760, 72.8777],
        'delhi': [28.6139, 77.2090],
        'bangalore': [12.9716, 77.5946],
        'chennai': [13.0827, 80.2707],
        'hyderabad': [17.3850, 78.4867],
        'kolkata': [22.5726, 88.3639],
        'bangkok': [13.7563, 100.5018],
        'seoul': [37.5665, 126.9780],
        'mexico city': [19.4326, -99.1332],
        'toronto': [43.6532, -79.3832],
        'vancouver': [49.2827, -123.1207],
        'montreal': [45.5017, -73.5673],
        'rio de janeiro': [-22.9068, -43.1729],
        'cape town': [-33.9249, 18.4241],
        'auckland': [-36.8485, 174.7633],
        'rome': [41.9028, 12.4964],
        'madrid': [40.4168, -3.7038],
        'amsterdam': [52.3676, 4.9041],
        'brussels': [50.8503, 4.3517],
        'vienna': [48.2082, 16.3738],
        'zurich': [47.3769, 8.5417],
        'stockholm': [59.3293, 18.0686],
        'oslo': [59.9139, 10.7522],
        'helsinki': [60.1699, 24.9384],
        'copenhagen': [55.6761, 12.5683],
        'dublin': [53.3498, -6.2603],
        'edinburgh': [55.9533, -3.1883],
        'glasgow': [55.8642, -4.2518],
        'manchester': [53.4808, -2.2426],
        'birmingham': [52.4862, -1.8904],
        'leeds': [53.8008, -1.5491],
        'bristol': [51.4545, -2.5879],
        'liverpool': [53.4084, -2.9916],
        'santiago': [-33.4489, -70.6693],
        'buenos aires': [-34.6037, -58.3816],
        'lima': [-12.0464, -77.0428],
        'bogota': [4.7110, -74.0721],
        'caracas': [10.4806, -66.9036],
        'panama city': [8.9824, -79.5199],
        'san jose cr': [9.9281, -84.0907],
        'guatemala city': [14.6349, -90.5069],
        'managua': [12.1150, -86.2362],
        'san salvador': [13.6929, -89.2182],
        'tehran': [35.6892, 51.3890],
        'baghdad': [33.3152, 44.3661],
        'riyadh': [24.7136, 46.6753],
        'kuwait city': [29.3759, 47.9774],
        'doha': [25.2854, 51.5310],
        'muscat': [23.5880, 58.3829],
        'islamabad': [33.6844, 73.0479],
        'kabul': [34.5553, 69.2075],
        'tashkent': [41.2995, 69.2401],
        'astana': [51.1694, 71.4491],
        'baku': [40.4093, 49.8671],
        'tbilisi': [41.7151, 44.8271],
        'yerevan': [40.1792, 44.4991],
        'chisinau': [47.0105, 28.8638],
        'minsk': [53.9045, 27.5615],
        'kiev': [50.4501, 30.5234],
        'warsaw': [52.2297, 21.0122],
        'prague': [50.0755, 14.4378],
        'budapest': [47.4979, 19.0402],
        'bucharest': [44.4268, 26.1025],
        'sofia': [42.6977, 23.3219],
        'belgrade': [44.7866, 20.4489],
        'zagreb': [45.8150, 15.9819],
        'ljubljana': [46.0569, 14.5058],
        'bratislava': [48.1486, 17.1077],
        'athens': [37.9838, 23.7275],
        'tirana': [41.3275, 19.8187],
        'skopje': [41.9973, 21.4280],
        'sarajevo': [43.8563, 18.4131],
        'podgorica': [42.4304, 19.2594],
        'pristina': [42.6629, 21.1655],
        'valletta': [35.8989, 14.5146],
        'nicosia': [35.1856, 33.3823],
        'cairo': [30.0444, 31.2357],
        'algiers': [36.7538, 3.0588],
        'tunis': [36.8065, 10.1815],
        'tripoli': [32.8872, 13.1913],
        'rabat': [34.0209, -6.8416],
        'dakar': [14.7167, -17.4677],
        'abuja': [9.0765, 7.3986],
        'lagos': [6.5244, 3.3792],
        'nairobi': [-1.2921, 36.8219],
        'addis ababa': [9.0320, 38.7469],
        'khartoum': [15.5007, 32.5599],
        'kampala': [0.3476, 32.5825],
        'kigali': [-1.9441, 30.0619],
        'dar es salaam': [-6.7924, 39.2083],
        'maputo': [-25.9692, 32.5732],
        'harare': [-17.8252, 31.0335],
        'gaborone': [-24.6282, 25.9231],
        'windhoek': [-22.5609, 17.0658],
        'luanda': [-8.8390, 13.2894],
        'kinshasa': [-4.4419, 15.2663],
        'brazzaville': [-4.2634, 15.2429],
        'yaounde': [3.8480, 11.5021],
        'douala': [4.0511, 9.7679],
        'accra': [5.6037, -0.1870],
        'abidjan': [5.3595, -4.0083],
        'bamako': [12.6392, -8.0029],
        'ouagadougou': [12.3714, -1.5197],
        'niamey': [13.5127, 2.1126],
        'n\'djamena': [12.1348, 15.0557],
        'bangui': [4.3947, 18.5582],
        'libreville': [0.4162, 9.4673],
        'malabo': [3.7504, 8.7371],
        'sao tome': [0.3302, 6.7333],
        'porto novo': [6.4966, 2.6287],
        'cotonou': [6.3703, 2.3912],
        'lome': [6.1255, 1.2257]
    };

    // Get coordinates from location string
    const getCoordinates = (location) => {
        if (!location) return null;
        
        const lowerLoc = location.toLowerCase().trim();
        
        // Check exact match first
        for (const [city, coords] of Object.entries(fallbackCoords)) {
            if (lowerLoc.includes(city) || city.includes(lowerLoc)) {
                return coords;
            }
        }
        
        // If no match found, return null
        return null;
    };

    useEffect(() => {
        setLoading(true);
        setError(null);

        console.log('📍 Processing locations:', { current, pickup, dropoff });

        // Get coordinates for each location
        const coords = [];
        const locations = [current, pickup, dropoff];
        
        for (const loc of locations) {
            const coord = getCoordinates(loc);
            if (coord) {
                coords.push(coord);
                console.log(`✅ Found coordinates for: ${loc}`);
            } else {
                console.log(`❌ No coordinates found for: ${loc}`);
            }
        }

        if (coords.length > 0) {
            setPositions(coords);
            setLoading(false);
        } else {
            setError('No locations found. Please try with different location names.');
            setLoading(false);
        }
    }, [current, pickup, dropoff]);

    // Loading state
    if (loading) {
        return (
            <div style={{ 
                height: '100%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                backgroundColor: '#f5f5f5',
                borderRadius: '8px'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>🗺️</div>
                    <div>Loading map...</div>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div style={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                alignItems: 'center', 
                justifyContent: 'center',
                backgroundColor: '#ffebee',
                borderRadius: '8px',
                padding: '20px'
            }}>
                <div style={{ fontSize: '48px' }}>⚠️</div>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#c62828', marginTop: '8px' }}>
                    {error}
                </div>
                <div style={{ fontSize: '14px', color: '#666', marginTop: '8px' }}>
                    Try: "Los Angeles" or "London, UK"
                </div>
            </div>
        );
    }

    // No positions
    if (positions.length === 0) {
        return (
            <div style={{ 
                height: '100%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                backgroundColor: '#f5f5f5',
                borderRadius: '8px'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '48px' }}>📍</div>
                    <div>No locations found</div>
                </div>
            </div>
        );
    }

    // Calculate center
    const avgLat = positions.reduce((sum, c) => sum + c[0], 0) / positions.length;
    const avgLng = positions.reduce((sum, c) => sum + c[1], 0) / positions.length;

    const locationLabels = ['📍 Current', '📦 Pickup', '🏁 Dropoff'];
    const markerColors = ['#4CAF50', '#2196F3', '#FF5722'];

    return (
        <MapContainer 
            center={[avgLat, avgLng]} 
            zoom={5}
            style={{ height: '100%', width: '100%', borderRadius: '8px' }}
        >
            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            
            {/* Draw route line */}
            {positions.length >= 2 && (
                <Polyline 
                    positions={positions} 
                    color="#2196F3" 
                    weight={4} 
                    opacity={0.7}
                />
            )}
            
            {/* Markers */}
            {positions.map((pos, index) => (
                <Marker key={index} position={pos}>
                    <Popup>
                        <strong>{locationLabels[index]}</strong><br />
                        {index === 0 ? current : index === 1 ? pickup : dropoff}
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
};

export default RouteMap;
