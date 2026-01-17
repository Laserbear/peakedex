import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { formatDistance, formatElevation, metersToMiles, metersToFeet } from '../../utils/gpsParser';
import { generateElevationProfile } from '../../utils/terrainUtils';

export function RouteDetail({ route, onClose, onToggleClimbed }) {
  const elevationProfile = useMemo(() => {
    if (!route?.coordinates) return [];
    return generateElevationProfile(route.coordinates);
  }, [route?.coordinates]);

  if (!route) return null;

  return (
    <div className="absolute bottom-4 left-4 right-4 z-10 md:left-auto md:w-96">
      <div className="bg-gray-900/95 backdrop-blur-sm rounded-xl border border-gray-700 overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-white truncate">{route.name}</h2>
              {route.description && (
                <p className="text-sm text-gray-400 mt-1 line-clamp-2">{route.description}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Climb toggle */}
          <button
            onClick={() => onToggleClimbed(route.id, !route.climbed)}
            className={`mt-3 w-full py-2 rounded-lg font-medium text-sm transition-colors ${
              route.climbed
                ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {route.climbed ? 'Climbed!' : 'Mark as Climbed'}
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2 p-4 border-b border-gray-700">
          <div className="text-center">
            <div className="text-xs text-gray-400">Distance</div>
            <div className="text-sm font-semibold text-white">
              {formatDistance(route.stats?.distance || 0)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-400">Gain</div>
            <div className="text-sm font-semibold text-green-400">
              {formatElevation(route.stats?.elevationGain || 0)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-400">Max</div>
            <div className="text-sm font-semibold text-white">
              {formatElevation(route.stats?.maxElevation || 0)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-400">Min</div>
            <div className="text-sm font-semibold text-white">
              {formatElevation(route.stats?.minElevation || 0)}
            </div>
          </div>
        </div>

        {/* Elevation profile chart */}
        {elevationProfile.length > 0 && (
          <div className="p-4">
            <div className="text-xs text-gray-400 mb-2">Elevation Profile</div>
            <div className="h-24">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={elevationProfile} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                  <defs>
                    <linearGradient id="elevationGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="distanceMiles"
                    tick={{ fontSize: 10, fill: '#9ca3af' }}
                    tickFormatter={(v) => `${v.toFixed(1)}`}
                    axisLine={{ stroke: '#374151' }}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="elevationFeet"
                    tick={{ fontSize: 10, fill: '#9ca3af' }}
                    tickFormatter={(v) => `${Math.round(v)}`}
                    axisLine={{ stroke: '#374151' }}
                    tickLine={false}
                    width={40}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1f2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    labelFormatter={(v) => `${v.toFixed(2)} mi`}
                    formatter={(v) => [`${Math.round(v)} ft`, 'Elevation']}
                  />
                  <Area
                    type="monotone"
                    dataKey="elevationFeet"
                    stroke="#22c55e"
                    strokeWidth={2}
                    fill="url(#elevationGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Meta info */}
        <div className="px-4 pb-4 text-xs text-gray-500">
          <div className="flex justify-between">
            <span>Source: {route.source?.toUpperCase()}</span>
            <span>Added {new Date(route.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RouteDetail;
