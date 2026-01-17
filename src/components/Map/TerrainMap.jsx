import { useEffect, useState, useMemo } from 'react';
import DeckGL from '@deck.gl/react';
import { TerrainLayer } from '@deck.gl/geo-layers';
import { PathLayer } from '@deck.gl/layers';

export function TerrainMap({
  viewState,
  onViewStateChange,
  routes = [],
  selectedRouteId = null,
  onRouteClick,
  mapboxToken
}) {
  const [layers, setLayers] = useState([]);

  const { terrainImage, surfaceImage } = useMemo(() => ({
    terrainImage: `https://api.mapbox.com/v4/mapbox.terrain-rgb/{z}/{x}/{y}.png?access_token=${mapboxToken}`,
    surfaceImage: `https://api.mapbox.com/v4/mapbox.satellite/{z}/{x}/{y}@2x.png?access_token=${mapboxToken}`
  }), [mapboxToken]);

  useEffect(() => {
    if (!mapboxToken) return;

    const newLayers = [
      // Base terrain layer
      new TerrainLayer({
        id: 'terrain',
        minZoom: 0,
        maxZoom: 23,
        elevationDecoder: {
          rScaler: 6553.6,
          gScaler: 25.6,
          bScaler: 0.1,
          offset: -10000
        },
        elevationData: terrainImage,
        texture: surfaceImage,
        wireframe: false,
        color: [255, 255, 255],
        operation: 'terrain+draw'
      }),

      // Route paths
      ...routes.map(route => {
        const isSelected = route.id === selectedRouteId;
        const coords = route.coordinates || [];

        return new PathLayer({
          id: `route-${route.id}`,
          data: [{ path: coords, route }],
          getPath: d => d.path.map(c => [c[0], c[1], (c[2] || 0) + 50]), // Offset above terrain
          getColor: d => {
            if (route.climbed) {
              return isSelected ? [34, 197, 94, 255] : [34, 197, 94, 200]; // Green for climbed
            }
            return isSelected ? [59, 130, 246, 255] : [59, 130, 246, 180]; // Blue for wishlist
          },
          getWidth: isSelected ? 8 : 5,
          widthUnits: 'pixels',
          widthMinPixels: isSelected ? 4 : 2,
          widthMaxPixels: isSelected ? 12 : 8,
          capRounded: true,
          jointRounded: true,
          billboard: true,
          pickable: true,
          onClick: ({ object }) => {
            if (object && onRouteClick) {
              onRouteClick(object.route);
            }
          }
        });
      })
    ];

    setLayers(newLayers);
  }, [routes, selectedRouteId, onRouteClick, mapboxToken, terrainImage, surfaceImage]);

  if (!mapboxToken) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <DeckGL
      viewState={viewState}
      onViewStateChange={onViewStateChange}
      controller={{
        touchRotate: true,
        keyboard: true,
        doubleClickZoom: true
      }}
      layers={layers}
      getTooltip={({ object }) => {
        if (object?.route) {
          return {
            text: `${object.route.name}\n${object.route.climbed ? 'Climbed' : 'Wishlist'}`,
            style: {
              backgroundColor: '#1f2937',
              color: '#fff',
              padding: '8px 12px',
              borderRadius: '6px',
              fontSize: '14px'
            }
          };
        }
        return null;
      }}
    />
  );
}

export default TerrainMap;
