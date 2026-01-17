import Dexie from 'dexie';

export const db = new Dexie('MountainPokedex');

db.version(1).stores({
  routes: '++id, name, climbed, climbedDate, source, createdAt',
  collections: '++id, name, createdAt'
});

// Route schema:
// {
//   id: auto-increment,
//   name: string,
//   description: string,
//   coordinates: [[lng, lat, elevation], ...],
//   stats: {
//     distance: number,      // meters
//     elevationGain: number, // meters
//     maxElevation: number,
//     minElevation: number
//   },
//   climbed: boolean,
//   climbedDate: Date | null,
//   notes: string,
//   source: 'gpx' | 'kml' | 'alltrails' | 'manual',
//   originalFile: string,    // filename
//   createdAt: Date,
//   updatedAt: Date
// }

// Collections schema:
// {
//   id: auto-increment,
//   name: string,
//   routeIds: number[],
//   createdAt: Date
// }

export default db;
