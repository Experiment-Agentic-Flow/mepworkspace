import { Log, LogsState } from './logs.reducer';
import { logsQuery } from './logs.selectors';

describe('Logs Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getLogsId = (it) => it['id'];

  let storeState;

  beforeEach(() => {
    const createLogs = (id: string, error = '', occured = new Date()): Log => ({
      id,
      type: '',
      message: error || `name-${id}`,
      occured: occured || new Date(),
    });
    storeState = {
      logs: {
        list: [createLogs('PRODUCT-AAA'), createLogs('PRODUCT-BBB'), createLogs('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true,
      },
    };
  });

  describe('Logs Selectors', () => {
    it('getAllLogs() should return the list of Logs', () => {
      const results = logsQuery.getAllLogs(storeState);
      const selId = getLogsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getAllLogs() should return empty list of Logs when not loaded', () => {
      storeState = {
        ...storeState,
        logs: {
          ...storeState.logs,
          loaded: false,
        },
      };

      const results = logsQuery.getAllLogs(storeState);

      expect(results.length).toBe(0);
    });

    it('getSelectedLogs() should return the selected Entity', () => {
      const result = logsQuery.getSelectedLogs(storeState);
      const selId = getLogsId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedLogs() should return undefined when invalid selectedId', () => {
      storeState = {
        ...storeState,
        logs: {
          ...storeState.logs,
          selectedId: 'PRODUCT-DDD',
        },
      };
      const result = logsQuery.getSelectedLogs(storeState);

      expect(result).toBe(undefined);
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = logsQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = logsQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
