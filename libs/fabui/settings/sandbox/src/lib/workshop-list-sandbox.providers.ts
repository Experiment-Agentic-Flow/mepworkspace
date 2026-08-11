import { Provider } from '@angular/core';
import { WORKSHOP_LIST_DATA_PORT } from '@hcworkspace/fabui/settings/models';
import { MockWorkshopListAdapter } from './mock-workshop-list.adapter';

/**
 * Bound on the sandbox page COMPONENT's `providers`, never on the route — see
 * DEV-HANDOFF.md #2 for why a route-level `providers` array is a boundary violation here.
 *
 * The concrete class is also provided under its own type so the page can reach the sandbox-only
 * `loadScenario()` affordance (scenario switching) without it leaking into the production port
 * contract.
 */
export function provideWorkshopListSandboxMock(): Provider[] {
  return [MockWorkshopListAdapter, { provide: WORKSHOP_LIST_DATA_PORT, useExisting: MockWorkshopListAdapter }];
}
