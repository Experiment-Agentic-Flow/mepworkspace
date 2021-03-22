import { procurmentListsQuery } from './procurment-lists.selectors';
describe('ProcurmentLists Selectors', () => {
  let storeState: any = null;

  beforeEach(() => {
    storeState = {
      procurmentLists: {
        isPanelOpen: false,
      },
    };
  });

  it('getStatusPanel() should return the current status for the panel (opened or closed)', () => {
    storeState.procurmentLists.isPanelOpen = true;

    const result = procurmentListsQuery.getStatusPanel(storeState);

    expect(result).toEqual(true);
  });
});
