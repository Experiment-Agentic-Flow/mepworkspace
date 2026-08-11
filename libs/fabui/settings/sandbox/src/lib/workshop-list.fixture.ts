// Local static fixture (strategy B — standalone surface, not a step in the shared fabrication
// workflow, so a private fixture is the right call here: it only needs to prove LAYOUT).
//
// Raw shape follows WORKSHOP_CONFIGURATION_API_CONTRACT.md's Workshop resource
// (id, name, status, sortOrder) — everything else (activeLabel, workAreaCount) is resolved by the
// adapter, matching what a real data-access adapter would derive from `GET /workshops`.

export interface WorkshopFixtureEntity {
  id: string;
  name: string;
  status: 'active' | 'inactive';
  sortOrder: number;
  workAreaCount: number;
}

export const TYPICAL_WORKSHOPS: WorkshopFixtureEntity[] = [
  { id: 'ws_pipe', name: 'Pipe Shop', status: 'active', sortOrder: 1, workAreaCount: 4 },
  { id: 'ws_duct', name: 'Duct Shop', status: 'active', sortOrder: 2, workAreaCount: 2 },
  { id: 'ws_plate', name: 'Plate Shop', status: 'inactive', sortOrder: 3, workAreaCount: 0 },
];

export const EMPTY_WORKSHOPS: WorkshopFixtureEntity[] = [];

export const EDGE_CASE_WORKSHOPS: WorkshopFixtureEntity[] = [
  {
    id: 'ws_long',
    name: 'Northeast Regional Fabrication and Assembly Shop No. 3',
    status: 'active',
    sortOrder: 1,
    workAreaCount: 12,
  },
  { id: 'ws_new', name: 'New Shop', status: 'inactive', sortOrder: 2, workAreaCount: 0 },
];
