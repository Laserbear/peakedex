/**
 * Get the bounding box for a set of coordinates
 * @param {Array} coordinates - Array of [lng, lat, elevation]
 * @returns {Object} Bounding box with minLng, maxLng, minLat, maxLat
 */
export function getBoundingBox(coordinates) {
  if (!coordinates || coordinates.length === 0) {
    return null;
  }

  let minLng = Infinity, maxLng = -Infinity;
  let minLat = Infinity, maxLat = -Infinity;

  for (const [lng, lat] of coordinates) {
    minLng = Math.min(minLng, lng);
    maxLng = Math.max(maxLng, lng);
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
  }

  return { minLng, maxLng, minLat, maxLat };
}

/**
 * Calculate the center point of coordinates
 * @param {Array} coordinates - Array of [lng, lat, elevation]
 * @returns {Object} Center point with lng, lat
 */
export function getCenter(coordinates) {
  if (!coordinates || coordinates.length === 0) {
    return { lng: -105.5, lat: 39.5 }; // Default to Colorado
  }

  const bbox = getBoundingBox(coordinates);
  return {
    lng: (bbox.minLng + bbox.maxLng) / 2,
    lat: (bbox.minLat + bbox.maxLat) / 2
  };
}

/**
 * Calculate appropriate zoom level based on bounding box
 * @param {Object} bbox - Bounding box
 * @returns {number} Zoom level
 */
export function getZoomForBounds(bbox) {
  if (!bbox) return 10;

  const latDiff = bbox.maxLat - bbox.minLat;
  const lngDiff = bbox.maxLng - bbox.minLng;
  const maxDiff = Math.max(latDiff, lngDiff);

  // Approximate zoom levels
  if (maxDiff > 10) return 5;
  if (maxDiff > 5) return 6;
  if (maxDiff > 2) return 7;
  if (maxDiff > 1) return 8;
  if (maxDiff > 0.5) return 9;
  if (maxDiff > 0.2) return 10;
  if (maxDiff > 0.1) return 11;
  if (maxDiff > 0.05) return 12;
  return 13;
}

/**
 * Generate elevation profile data for charting
 * @param {Array} coordinates - Array of [lng, lat, elevation]
 * @returns {Array} Profile data with distance and elevation
 */
export function generateElevationProfile(coordinates) {
  if (!coordinates || coordinates.length < 2) {
    return [];
  }

  const profile = [];
  let cumulativeDistance = 0;

  for (let i = 0; i < coordinates.length; i++) {
    const [lng, lat, elevation] = coordinates[i];

    if (i > 0) {
      const [prevLng, prevLat] = coordinates[i - 1];
      cumulativeDistance += haversineDistance(prevLat, prevLng, lat, lng);
    }

    profile.push({
      distance: cumulativeDistance,
      elevation: elevation,
      distanceMiles: cumulativeDistance * 0.000621371,
      elevationFeet: elevation * 3.28084
    });
  }

  return profile;
}

/**
 * Haversine distance calculation
 */
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000;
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
 * Get color based on elevation
 * @param {number} elevation - Elevation in meters
 * @param {number} minEle - Minimum elevation
 * @param {number} maxEle - Maximum elevation
 * @returns {Array} RGB color array
 */
export function getElevationColor(elevation, minEle, maxEle) {
  const t = maxEle > minEle
    ? (elevation - minEle) / (maxEle - minEle)
    : 0.5;

  // Green to yellow to red gradient
  if (t < 0.5) {
    const s = t * 2;
    return [
      Math.round(34 + s * (234 - 34)),   // Green to yellow
      Math.round(197 + s * (179 - 197)),
      Math.round(94 - s * 94)
    ];
  } else {
    const s = (t - 0.5) * 2;
    return [
      Math.round(234 + s * (239 - 234)),  // Yellow to red
      Math.round(179 - s * 111),
      Math.round(0 + s * 68)
    ];
  }
}

/**
 * Simplify coordinates for rendering performance
 * Uses Ramer-Douglas-Peucker algorithm
 * @param {Array} coordinates
 * @param {number} tolerance
 * @returns {Array} Simplified coordinates
 */
export function simplifyCoordinates(coordinates, tolerance = 0.0001) {
  if (coordinates.length <= 2) return coordinates;

  const sqTolerance = tolerance * tolerance;

  // Find the point with the maximum distance
  let maxDist = 0;
  let maxIndex = 0;

  const first = coordinates[0];
  const last = coordinates[coordinates.length - 1];

  for (let i = 1; i < coordinates.length - 1; i++) {
    const dist = perpendicularDistance(coordinates[i], first, last);
    if (dist > maxDist) {
      maxDist = dist;
      maxIndex = i;
    }
  }

  // If max distance is greater than tolerance, recursively simplify
  if (maxDist > sqTolerance) {
    const left = simplifyCoordinates(coordinates.slice(0, maxIndex + 1), tolerance);
    const right = simplifyCoordinates(coordinates.slice(maxIndex), tolerance);

    return left.slice(0, -1).concat(right);
  }

  return [first, last];
}

function perpendicularDistance(point, lineStart, lineEnd) {
  const [x, y] = point;
  const [x1, y1] = lineStart;
  const [x2, y2] = lineEnd;

  const A = x - x1;
  const B = y - y1;
  const C = x2 - x1;
  const D = y2 - y1;

  const dot = A * C + B * D;
  const lenSq = C * C + D * D;
  let param = -1;

  if (lenSq !== 0) param = dot / lenSq;

  let xx, yy;

  if (param < 0) {
    xx = x1;
    yy = y1;
  } else if (param > 1) {
    xx = x2;
    yy = y2;
  } else {
    xx = x1 + param * C;
    yy = y1 + param * D;
  }

  const dx = x - xx;
  const dy = y - yy;

  return dx * dx + dy * dy;
}
