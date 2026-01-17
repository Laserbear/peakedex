import { formatDistance, formatElevation } from '../../utils/gpsParser';

export function RouteCard({
  route,
  isSelected,
  onSelect,
  onDelete,
  onToggleClimbed
}) {
  const handleClimbedToggle = (e) => {
    e.stopPropagation();
    onToggleClimbed(route.id, !route.climbed);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (confirm(`Delete "${route.name}"?`)) {
      onDelete(route.id);
    }
  };

  return (
    <div
      onClick={() => onSelect(route)}
      className={`p-3 cursor-pointer transition-colors border-b border-gray-800 ${
        isSelected
          ? 'bg-gray-800 border-l-2 border-l-blue-500'
          : 'hover:bg-gray-800/50'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Climb status toggle */}
        <button
          onClick={handleClimbedToggle}
          className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors flex-shrink-0 ${
            route.climbed
              ? 'bg-green-500 border-green-500 text-white'
              : 'border-gray-500 hover:border-green-500 text-transparent hover:text-gray-500'
          }`}
          title={route.climbed ? 'Mark as not climbed' : 'Mark as climbed'}
        >
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </button>

        <div className="flex-1 min-w-0">
          <h3 className="text-white font-medium text-sm truncate">
            {route.name}
          </h3>

          {/* Stats */}
          <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              {formatDistance(route.stats?.distance || 0)}
            </span>
            <span className="flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
              {formatElevation(route.stats?.elevationGain || 0)}
            </span>
          </div>

          {/* Max elevation */}
          <div className="mt-1 text-xs text-gray-500">
            Max: {formatElevation(route.stats?.maxElevation || 0)}
          </div>

          {/* Climbed date */}
          {route.climbed && route.climbedDate && (
            <div className="mt-1 text-xs text-green-400">
              Climbed {new Date(route.climbedDate).toLocaleDateString()}
            </div>
          )}
        </div>

        {/* Delete button */}
        <button
          onClick={handleDelete}
          className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-gray-700 rounded transition-colors"
          title="Delete route"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default RouteCard;
