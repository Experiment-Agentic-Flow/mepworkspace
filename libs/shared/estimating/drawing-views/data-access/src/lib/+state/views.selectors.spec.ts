import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { ViewsPartialState, initialState } from './views.reducer';
import { viewsQuery } from './views.selectors';

describe('Views Selectors', () => {
  const ERROR_MSG = 'No Error Available';

  let state: ViewsPartialState;

  beforeEach(() => {
    const testViews: View[] = [
      {
        id: 'view-1',
        name: 'view-1',
        viewport: null,
        estimateJobId: 'estimate-1',
        companyId: 'company-1',
        creationDate: null,
        drawingId: 'drawing-1',
        userId: 'user-id',
        userName: 'user-name',
        linkedViewId: null,
        annotationGroupId: null,
      },
      {
        id: 'view-2',
        name: 'view-2',
        viewport: null,
        estimateJobId: 'estimate-1',
        companyId: 'company-1',
        creationDate: null,
        drawingId: 'drawing-1',
        userId: 'user-id',
        userName: 'user-name',
        linkedViewId: null,
        annotationGroupId: null,
      },
      {
        id: 'view-3',
        name: 'view-3',
        viewport: null,
        estimateJobId: 'estimate-1',
        companyId: 'company-1',
        creationDate: null,
        drawingId: 'drawing-1',
        userId: 'user-id',
        userName: 'user-name',
        linkedViewId: null,
        annotationGroupId: null,
      },
    ];

    state = {
      views: {
        views: testViews,
        loaded: false,
      },
    };
  });

  describe('Views Selectors', () => {
    it('getAllViews() should return the list of Views', () => {
      const results = viewsQuery.getAllViews(state);

      expect(results.length).toBe(3);
    });

    it('getViewsLoaded() should return the current "loaded" status', () => {
      const result = viewsQuery.getViewsLoaded(state);

      expect(result).toBe(false);
    });
  });
});
