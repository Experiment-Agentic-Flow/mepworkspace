import * as SidebarActions from './sidebar.actions';

describe('Sidebar Actions', () => {

  it('should create sidebarEffectsInit action', () => {
    const action = SidebarActions.sidebarEffectsInit();
    expect(action.type).toBe('[Sidebar] Init');
  });
});
