import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { parseGpsFile } from '../utils/gpsParser';

/**
 * Hook for route CRUD operations
 * @param {Object} options - Filter options
 * @param {string} options.filter - 'all' | 'climbed' | 'wishlist'
 * @param {string} options.search - Search query
 */
export function useRoutes(options = {}) {
  const { filter = 'all', search = '' } = options;

  // Live query for routes
  const routes = useLiveQuery(async () => {
    let collection = db.routes.orderBy('createdAt').reverse();

    const allRoutes = await collection.toArray();

    // Apply filters
    let filtered = allRoutes;

    if (filter === 'climbed') {
      filtered = filtered.filter(r => r.climbed);
    } else if (filter === 'wishlist') {
      filtered = filtered.filter(r => !r.climbed);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(r =>
        r.name.toLowerCase().includes(searchLower) ||
        r.description?.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [filter, search]);

  // Add a new route from a GPS file
  const addRouteFromFile = async (file) => {
    const parsed = await parseGpsFile(file);

    const route = {
      ...parsed,
      climbed: false,
      climbedDate: null,
      notes: '',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const id = await db.routes.add(route);
    return { ...route, id };
  };

  // Update route
  const updateRoute = async (id, updates) => {
    await db.routes.update(id, {
      ...updates,
      updatedAt: new Date()
    });
  };

  // Toggle climbed status
  const toggleClimbed = async (id, climbed) => {
    await db.routes.update(id, {
      climbed,
      climbedDate: climbed ? new Date() : null,
      updatedAt: new Date()
    });
  };

  // Delete route
  const deleteRoute = async (id) => {
    await db.routes.delete(id);
  };

  // Get route by ID
  const getRoute = async (id) => {
    return await db.routes.get(id);
  };

  // Get stats
  const stats = useLiveQuery(async () => {
    const all = await db.routes.toArray();
    const climbed = all.filter(r => r.climbed);

    return {
      total: all.length,
      climbed: climbed.length,
      wishlist: all.length - climbed.length,
      totalDistance: all.reduce((sum, r) => sum + (r.stats?.distance || 0), 0),
      totalElevationGain: all.reduce((sum, r) => sum + (r.stats?.elevationGain || 0), 0)
    };
  });

  return {
    routes: routes || [],
    stats: stats || { total: 0, climbed: 0, wishlist: 0, totalDistance: 0, totalElevationGain: 0 },
    addRouteFromFile,
    updateRoute,
    toggleClimbed,
    deleteRoute,
    getRoute,
    isLoading: routes === undefined
  };
}

/**
 * Hook for collection CRUD operations
 */
export function useCollections() {
  const collections = useLiveQuery(() =>
    db.collections.orderBy('createdAt').reverse().toArray()
  );

  const addCollection = async (name) => {
    const collection = {
      name,
      routeIds: [],
      createdAt: new Date()
    };
    return await db.collections.add(collection);
  };

  const addRouteToCollection = async (collectionId, routeId) => {
    const collection = await db.collections.get(collectionId);
    if (collection && !collection.routeIds.includes(routeId)) {
      await db.collections.update(collectionId, {
        routeIds: [...collection.routeIds, routeId]
      });
    }
  };

  const removeRouteFromCollection = async (collectionId, routeId) => {
    const collection = await db.collections.get(collectionId);
    if (collection) {
      await db.collections.update(collectionId, {
        routeIds: collection.routeIds.filter(id => id !== routeId)
      });
    }
  };

  const deleteCollection = async (id) => {
    await db.collections.delete(id);
  };

  return {
    collections: collections || [],
    addCollection,
    addRouteToCollection,
    removeRouteFromCollection,
    deleteCollection
  };
}

export default useRoutes;
