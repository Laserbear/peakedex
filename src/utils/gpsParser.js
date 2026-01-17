import { gpx, kml } from '@tmcw/togeojson';

/**
 * Parse a GPS file (GPX or KML) and extract route data
 * @param {File} file - The GPS file to parse
 * @returns {Promise<Object>} Parsed route data
 */
export async function parseGpsFile(file) {
  const text = await file.text();
  const extension = file.name.split('.').pop().toLowerCase();

  let geojson;
  let source;

  if (extension === 'gpx') {
    const dom = new DOMParser().parseFromString(text, 'application/xml');
    geojson = gpx(dom);
    source = 'gpx';
  } else if (extension === 'kml') {
    const dom = new DOMParser().parseFromString(text, 'application/xml');
    geojson = kml(dom);
    source = 'kml';
  } else {
    throw new Error(`Unsupported file format: ${extension}`);
  }

  // Extract first LineString feature (the route)
  const lineFeature = geojson.features.find(
    f => f.geometry.type === 'LineString' || f.geometry.type === 'MultiLineString'
  );

  if (!lineFeature) {
    throw new Error('No route found in file');
  }

  // Get coordinates (handle both LineString and MultiLineString)
  let coordinates;
  if (lineFeature.geometry.type === 'MultiLineString') {
    // Flatten multi-line into single array
    coordinates = lineFeature.geometry.coordinates.flat();
  } else {
    coordinates = lineFeature.geometry.coordinates;
  }

  // Ensure coordinates have elevation (default to 0 if missing)
  coordinates = coordinates.map(coord => {
    const [lng, lat, ele = 0] = coord;
    return [lng, lat, ele];
  });

  // Extract name from properties or file name
  const name = lineFeature.properties?.name ||
               file.name.replace(/\.(gpx|kml)$/i, '');

  // Calculate stats
  const stats = calculateStats(coordinates);

  return {
    name,
    description: lineFeature.properties?.desc || '',
    coordinates,
    stats,
    source,
    originalFile: file.name
  };
}

/**
 * Calculate route statistics from coordinates
 * @param {Array} coordinates - Array of [lng, lat, elevation]
 * @returns {Object} Route statistics
 */
export function calculateStats(coordinates) {
  if (!coordinates || coordinates.length < 2) {
    return {
      distance: 0,
      elevationGain: 0,
      elevationLoss: 0,
      maxElevation: 0,
      minElevation: 0
    };
  }

  let distance = 0;
  let elevationGain = 0;
  let elevationLoss = 0;
  let maxElevation = coordinates[0][2];
  let minElevation = coordinates[0][2];

  for (let i = 1; i < coordinates.length; i++) {
    const [lng1, lat1, ele1] = coordinates[i - 1];
    const [lng2, lat2, ele2] = coordinates[i];

    // Calculate distance using Haversine formula
    distance += haversineDistance(lat1, lng1, lat2, lng2);

    // Calculate elevation changes
    const eleDiff = ele2 - ele1;
    if (eleDiff > 0) {
      elevationGain += eleDiff;
    } else {
      elevationLoss += Math.abs(eleDiff);
    }

    // Track min/max elevation
    maxElevation = Math.max(maxElevation, ele2);
    minElevation = Math.min(minElevation, ele2);
  }

  return {
    distance: Math.round(distance),
    elevationGain: Math.round(elevationGain),
    elevationLoss: Math.round(elevationLoss),
    maxElevation: Math.round(maxElevation),
    minElevation: Math.round(minElevation)
  };
}

/**
 * Calculate distance between two points using Haversine formula
 * @param {number} lat1 - Latitude of first point
 * @param {number} lng1 - Longitude of first point
 * @param {number} lat2 - Latitude of second point
 * @param {number} lng2 - Longitude of second point
 * @returns {number} Distance in meters
 */
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000; // Earth's radius in meters
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}

/**
 * Convert meters to miles
 * @param {number} meters
 * @returns {number} Miles
 */
export function metersToMiles(meters) {
  return meters * 0.000621371;
}

/**
 * Convert meters to feet
 * @param {number} meters
 * @returns {number} Feet
 */
export function metersToFeet(meters) {
  return meters * 3.28084;
}

/**
 * Format distance for display
 * @param {number} meters
 * @returns {string} Formatted distance
 */
export function formatDistance(meters) {
  const miles = metersToMiles(meters);
  return `${miles.toFixed(1)} mi`;
}

/**
 * Format elevation for display
 * @param {number} meters
 * @returns {string} Formatted elevation
 */
export function formatElevation(meters) {
  const feet = metersToFeet(meters);
  return `${Math.round(feet).toLocaleString()} ft`;
}
