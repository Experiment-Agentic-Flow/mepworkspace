import { LogAdded, LogsLoaded } from './logs.actions';
import { LogsState, Log, initialState, logsReducer } from './logs.reducer';
import { using } from 'jasmine-test-cases';

describe('Logs Reducer', () => {
  const getLogsId = (it) => it['id'];
  let createLogs;

  beforeEach(() => {
    createLogs = (id: string, error = '', occured = new Date()): Log => ({
      id,
      type: '',
      message: error || `name-${id}`,
      occured: occured || new Date(),
    });
  });

  describe('valid Logs actions ', () => {
    it('should return set the list of known Logs', () => {
      const logss = [createLogs('PRODUCT-AAA'), createLogs('PRODUCT-zzz')];
      const action = new LogsLoaded(logss);
      const result: LogsState = logsReducer(initialState, action);
      const selId: string = getLogsId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });

    it('should return a list of logs after adding a new log', () => {
      const action = new LogAdded(createLogs('PRODUCT-AAA'));
      const result: LogsState = logsReducer(initialState, action);
      expect(result.list.length).toBe(1);
    });
  });

  describe('unknown action', () => {
    using.cases([undefined], [initialState]).it('should return the initial state', (state) => {
      const action = {} as any;
      const result = logsReducer(state, action);

      expect(result).toBe(initialState);
    });
  });
});
