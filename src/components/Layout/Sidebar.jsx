import { useState } from 'react';
import RouteList from '../Collection/RouteList';
import GpsUploader from '../Upload/GpsUploader';
import { formatDistance, formatElevation } from '../../utils/gpsParser';

export function Sidebar({
  routes,
  stats,
  selectedRouteId,
  onRouteSelect,
  onRouteDelete,
  onToggleClimbed,
  onFileUpload,
  filter,
  onFilterChange,
  search,
  onSearchChange
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (isCollapsed) {
    return (
      <div className="w-12 h-full bg-gray-900 border-r border-gray-700 flex flex-col items-center py-4">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          title="Expand sidebar"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
        <div className="mt-4 writing-vertical-rl text-gray-500 text-sm transform rotate-180">
          {stats.total} routes
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 h-full bg-gray-900 border-r border-gray-700 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <span>&#x26F0;</span>
            Peak Tracker
          </h1>
          <button
            onClick={() => setIsCollapsed(true)}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors"
            title="Collapse sidebar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-2 text-center text-sm mb-4">
          <div className="bg-gray-800 rounded-lg p-2">
            <div className="text-gray-400">Total</div>
            <div className="text-white font-semibold">{stats.total}</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-2">
            <div className="text-green-400">Climbed</div>
            <div className="text-white font-semibold">{stats.climbed}</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-2">
            <div className="text-blue-400">Wishlist</div>
            <div className="text-white font-semibold">{stats.wishlist}</div>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <input
            type="text"
            placeholder="Search routes..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-gray-800 text-white placeholder-gray-500 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <svg
            className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 bg-gray-800 rounded-lg p-1">
          {['all', 'climbed', 'wishlist'].map((f) => (
            <button
              key={f}
              onClick={() => onFilterChange(f)}
              className={`flex-1 py-1.5 px-3 rounded-md text-sm font-medium transition-colors ${
                filter === f
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Upload area */}
      <div className="p-4 border-b border-gray-700">
        <GpsUploader onFileUpload={onFileUpload} />
      </div>

      {/* Route list */}
      <div className="flex-1 overflow-y-auto">
        <RouteList
          routes={routes}
          selectedRouteId={selectedRouteId}
          onRouteSelect={onRouteSelect}
          onRouteDelete={onRouteDelete}
          onToggleClimbed={onToggleClimbed}
        />
      </div>

      {/* Footer stats */}
      {stats.total > 0 && (
        <div className="p-4 border-t border-gray-700 bg-gray-800/50">
          <div className="text-xs text-gray-400 space-y-1">
            <div className="flex justify-between">
              <span>Total Distance:</span>
              <span className="text-white">{formatDistance(stats.totalDistance)}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Elevation:</span>
              <span className="text-white">{formatElevation(stats.totalElevationGain)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Sidebar;
