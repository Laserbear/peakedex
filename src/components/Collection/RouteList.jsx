import RouteCard from './RouteCard';

export function RouteList({
  routes,
  selectedRouteId,
  onRouteSelect,
  onRouteDelete,
  onToggleClimbed
}) {
  if (routes.length === 0) {
    return (
      <div className="p-8 text-center">
        <div className="text-4xl mb-3">&#x1F3D4;</div>
        <p className="text-gray-400 text-sm">
          No routes yet. Drop a GPX or KML file above to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-800">
      {routes.map((route) => (
        <RouteCard
          key={route.id}
          route={route}
          isSelected={route.id === selectedRouteId}
          onSelect={onRouteSelect}
          onDelete={onRouteDelete}
          onToggleClimbed={onToggleClimbed}
        />
      ))}
    </div>
  );
}

export default RouteList;
