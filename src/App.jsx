import { useState, useCallback } from 'react';
import TerrainMap from './components/Map/TerrainMap';
import TokenSetup from './components/Map/TokenSetup';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import RouteDetail from './components/Collection/RouteDetail';
import { useRoutes } from './hooks/useRoutes';
import { useMapView } from './hooks/useMapView';
import { useMapboxToken } from './hooks/useMapboxToken';
import './index.css';

function App() {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const { token, setToken, clearToken, hasToken } = useMapboxToken();

  const {
    routes,
    stats,
    addRouteFromFile,
    deleteRoute,
    toggleClimbed,
    isLoading
  } = useRoutes({ filter, search });

  const {
    viewState,
    selectedRouteId,
    selectRoute,
    resetView,
    onViewStateChange
  } = useMapView();

  const selectedRoute = routes.find(r => r.id === selectedRouteId);

  const handleFileUpload = useCallback(async (file) => {
    const newRoute = await addRouteFromFile(file);
    selectRoute(newRoute);
  }, [addRouteFromFile, selectRoute]);

  const handleRouteSelect = useCallback((route) => {
    selectRoute(route);
  }, [selectRoute]);

  const handleRouteDelete = useCallback(async (id) => {
    if (id === selectedRouteId) {
      selectRoute(null);
    }
    await deleteRoute(id);
  }, [deleteRoute, selectedRouteId, selectRoute]);

  const handleToggleClimbed = useCallback(async (id, climbed) => {
    await toggleClimbed(id, climbed);
  }, [toggleClimbed]);

  const handleCloseDetail = useCallback(() => {
    selectRoute(null);
  }, [selectRoute]);

  // Show token setup if no token
  if (!hasToken) {
    return <TokenSetup onSubmit={setToken} />;
  }

  return (
    <div className="w-full h-full flex bg-gray-950">
      {/* Sidebar */}
      <Sidebar
        routes={routes}
        stats={stats}
        selectedRouteId={selectedRouteId}
        onRouteSelect={handleRouteSelect}
        onRouteDelete={handleRouteDelete}
        onToggleClimbed={handleToggleClimbed}
        onFileUpload={handleFileUpload}
        filter={filter}
        onFilterChange={setFilter}
        search={search}
        onSearchChange={setSearch}
      />

      {/* Map area */}
      <div className="flex-1 relative">
        <TerrainMap
          viewState={viewState}
          onViewStateChange={onViewStateChange}
          routes={routes}
          selectedRouteId={selectedRouteId}
          onRouteClick={handleRouteSelect}
          mapboxToken={token}
        />

        {/* Map controls */}
        <Header onResetView={resetView} onClearToken={clearToken} />

        {/* Route detail panel */}
        {selectedRoute && (
          <RouteDetail
            route={selectedRoute}
            onClose={handleCloseDetail}
            onToggleClimbed={handleToggleClimbed}
          />
        )}

        {/* Loading state */}
        {isLoading && (
          <div className="absolute inset-0 bg-gray-900/50 flex items-center justify-center">
            <div className="text-white">Loading...</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
