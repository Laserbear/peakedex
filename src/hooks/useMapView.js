import { useState, useCallback } from 'react';
import { getCenter, getBoundingBox, getZoomForBounds } from '../utils/terrainUtils';

const DEFAULT_VIEW_STATE = {
  longitude: -105.5,
  latitude: 39.5,
  zoom: 7,
  pitch: 45,
  bearing: 0,
  maxPitch: 85,
  minZoom: 4,
  maxZoom: 15
};

/**
 * Hook for managing map view state
 */
export function useMapView() {
  const [viewState, setViewState] = useState(DEFAULT_VIEW_STATE);
  const [selectedRouteId, setSelectedRouteId] = useState(null);

  // Fly to a specific route
  const flyToRoute = useCallback((route) => {
    if (!route || !route.coordinates || route.coordinates.length === 0) {
      return;
    }

    const center = getCenter(route.coordinates);
    const bbox = getBoundingBox(route.coordinates);
    const zoom = getZoomForBounds(bbox);

    setViewState(prev => ({
      ...prev,
      longitude: center.lng,
      latitude: center.lat,
      zoom: Math.min(zoom + 1, 14),
      pitch: 60,
      bearing: 0,
      transitionDuration: 1500
    }));
  }, []);

  // Fly to coordinates
  const flyToCoordinates = useCallback((lng, lat, zoom = 12) => {
    setViewState(prev => ({
      ...prev,
      longitude: lng,
      latitude: lat,
      zoom,
      pitch: 60,
      transitionDuration: 1500
    }));
  }, []);

  // Reset to default view
  const resetView = useCallback(() => {
    setViewState({
      ...DEFAULT_VIEW_STATE,
      transitionDuration: 1000
    });
  }, []);

  // Handle view state change
  const onViewStateChange = useCallback(({ viewState: newViewState }) => {
    setViewState(newViewState);
  }, []);

  // Select a route and fly to it
  const selectRoute = useCallback((route) => {
    setSelectedRouteId(route?.id || null);
    if (route) {
      flyToRoute(route);
    }
  }, [flyToRoute]);

  return {
    viewState,
    setViewState,
    selectedRouteId,
    selectRoute,
    flyToRoute,
    flyToCoordinates,
    resetView,
    onViewStateChange
  };
}

export default useMapView;
