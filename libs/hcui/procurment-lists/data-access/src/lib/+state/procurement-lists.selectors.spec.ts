import { procurementListsQuery } from './procurement-lists.selectors';
describe('ProcurementLists Selectors', () => {
  let storeState: any = null;

  beforeEach(() => {
    storeState = {
      procurementLists: {
        isPanelOpen: false,
      },
    };
  });

  it('getStatusPanel() should return the current status for the panel (opened or closed)', () => {
    storeState.procurementLists.isPanelOpen = true;

    const result = procurementListsQuery.getStatusPanel(storeState);

    expect(result).toEqual(true);
  });
});
