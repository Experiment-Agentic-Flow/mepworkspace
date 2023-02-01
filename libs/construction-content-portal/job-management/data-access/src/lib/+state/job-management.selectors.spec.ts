import { JobManagementEntity } from './job-management.models';
import { jobManagementAdapter, JobManagementPartialState, initialJobManagementState } from './job-management.reducer';
import * as JobManagementSelectors from './job-management.selectors';

describe('JobManagement Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getJobManagementId = (it: JobManagementEntity) => it.id;
  const createJobManagementEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as JobManagementEntity);

  let state: JobManagementPartialState;

  beforeEach(() => {
    state = {
      jobManagement: jobManagementAdapter.setAll(
        [
          createJobManagementEntity('PRODUCT-AAA'),
          createJobManagementEntity('PRODUCT-BBB'),
          createJobManagementEntity('PRODUCT-CCC'),
        ],
        {
          ...initialJobManagementState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('JobManagement Selectors', () => {
    it('getAllJobManagement() should return the list of JobManagement', () => {
      const results = JobManagementSelectors.getAllJobManagement(state);
      const selId = getJobManagementId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelected() should return the selected Entity', () => {
      const result = JobManagementSelectors.getSelected(state) as JobManagementEntity;
      const selId = getJobManagementId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getJobManagementLoaded() should return the current "loaded" status', () => {
      const result = JobManagementSelectors.getJobManagementLoaded(state);

      expect(result).toBe(true);
    });

    it('getJobManagementError() should return the current "error" state', () => {
      const result = JobManagementSelectors.getJobManagementError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
