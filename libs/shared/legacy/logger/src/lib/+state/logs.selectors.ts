import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LOGS_FEATURE_KEY, LogsState } from './logs.reducer';

// Lookup the 'Logs' feature state managed by NgRx
const getLogsState = createFeatureSelector<LogsState>(LOGS_FEATURE_KEY);

const getLoaded = createSelector(getLogsState, (state: LogsState) => state.loaded);
const getError = createSelector(getLogsState, (state: LogsState) => state.error);

const getAllLogs = createSelector(getLogsState, getLoaded, (state: LogsState, isLoaded) => {
  return isLoaded ? state.list : [];
});
const getSelectedId = createSelector(getLogsState, (state: LogsState) => state.selectedId);
const getSelectedLogs = createSelector(getAllLogs, getSelectedId, (logs, id) => {
  const result = logs.find((it) => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

export const logsQuery = {
  getLoaded,
  getError,
  getAllLogs,
  getSelectedLogs,
};
