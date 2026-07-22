import * as LabEqActions from './labeqdb.actions';
import { Action, createReducer, on } from '@ngrx/store';
import { LabEqDbsState } from './lab-eq-dbs-state.interface';

export const LABEQDBS_FEATURE_KEY = 'labeqdb';

export const initialLabEqDbState: LabEqDbsState = {
  laborDatabases: [],
  loadedLaborDatabases: false,
  databaseError: undefined,
  selectedDbId: undefined,
  selectedRateTableId: undefined,
  createdDbId: undefined,
  createdDb: undefined,

  restoredLabEqDb: undefined,
  restoredLabEqDbId: undefined,
  deletedLabEqDbId: undefined,
  duplicatedId: undefined,
  duplicated: undefined,
  updatedDb: undefined,
  updatedError: undefined,
  trades: [],
  loadedTrades: false,
  createdTrade: undefined,
  createdTradeId: undefined,
  errorOnTrades: undefined,
  updatedTrade: undefined,
  updatedTradeError: undefined,
  deletedTradeId: undefined,
  /** CREW */
  crewList: [],
  crewLoaded: false,
  errorOnCrewLoad: undefined,
  createdCrew: undefined,
  createdCrewId: undefined,
  updatedCrew: undefined,
  updatedCrewError: undefined,
  deletedCrewId: undefined,
  /**BlendedRateTable */
  blendedRateTable: [],
  blendedRateTablesLoaded: false,
  createdBlendedRateTable: undefined,
  createdBlendedRateTableId: undefined,
  errorOnBlendedRateTable: undefined,
  updatedBlendedRateTable: undefined,
  updatedBlendedRateTableError: undefined,
  deletedBlendedRateTableId: undefined,

  /** RATETABLE */
  rateTablesList: [],
  rateTablesLoaded: false,
  errorOnRateTableLoad: undefined,
  createdRateTable: undefined,
  createdRateTableId: undefined,
  updatedRateTable: undefined,
  updatedRateTableColumnFields: undefined,
  updatedRateTableError: undefined,
  deletedRateTableId: undefined,
  pendingColumnOps: 0,
  columnOperationFailedInBatch: false,

  /** RATETABLEMEMBERS */
  rateTableMembersList: [],
  rateTableMembersLoaded: false,
  errorOnRateTableMembersLoad: undefined,
  createdRateTableMember: undefined,
  createdRateTableMemberId: undefined,
  updatedRateTableMember: undefined,
  updatedRateTableMemberError: undefined,
  deletedRateTableMemberId: undefined,
};

const labEqDbReducer = createReducer(
  initialLabEqDbState,
  on(LabEqActions.LoadLabEqDbs, (state: LabEqDbsState, action) => ({
    ...initialLabEqDbState,
  })),

  on(LabEqActions.LabEqDbsLoaded, (state: LabEqDbsState, action) => ({
    ...state,
    laborDatabases: action.payload,
    loadedLaborDatabases: true,
  })),

  on(LabEqActions.LabEqDbsLoadError, (state: LabEqDbsState, action) => ({
    ...state,
    laborDatabases: [],
    databaseError: action.error,
    loadedLaborDatabases: false,
  })),

  on(LabEqActions.LabEqDbCreated, (state: LabEqDbsState, action) => ({
    ...state,
    laborDatabases: [...state.laborDatabases, action.payload],
    createdDb: action.payload,
    createdDbId: action.payload.id,
  })),

  on(LabEqActions.LabEqDbDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.laborDatabases.filter((d) => d.id !== action.id);
    return {
      ...state,
      laborDatabases: updatedList,
    };
  }),

  on(LabEqActions.LabEqDbUpdated, (state: LabEqDbsState, action) => {
    const updatedList = state.laborDatabases.filter((d) => d.id !== action.payload.id);
    return {
      ...state,
      laborDatabases: [...updatedList, action.payload],
    };
  }),

  on(LabEqActions.SelectedDbIdChanged, (state: LabEqDbsState, action) => ({
    ...state,
    selectedDbId: action.id,
  })),
  //Trades
  on(LabEqActions.LoadTrades, (state: LabEqDbsState, action) => ({
    ...state,
    loadedTrades: false,
  })),

  on(LabEqActions.TradesLoaded, (state: LabEqDbsState, action) => ({
    ...state,
    trades: action.payload,
    loadedTrades: true,
    deletedTradeId: undefined,
  })),

  on(LabEqActions.TradesLoadError, (state: LabEqDbsState, action) => ({
    ...state,
    trades: [],
    errorOnTrades: action.error,
    loadedTrades: false,
  })),

  on(LabEqActions.TradeCreated, (state: LabEqDbsState, action) => ({
    ...state,
    trades: [...state.trades, action.payload],
    createdTrade: action.payload,
    createdTradeId: action.payload.id,
  })),
  on(LabEqActions.TradeDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.trades.filter((d) => d.id !== action.id);
    return {
      ...state,
      trades: updatedList,
      deletedTradeId: action.id,
    };
  }),

  on(LabEqActions.TradeUpdated, (state: LabEqDbsState, action) => {
    const updatedList = state.trades.filter((d) => d.id !== action.payload.id);
    return {
      ...state,
      trades: [...updatedList, action.payload],
    };
  }),

  //Crews
  on(LabEqActions.LoadCrews, (state: LabEqDbsState, action) => ({
    ...state,
    crewLoaded: false,
  })),

  on(LabEqActions.CrewsLoaded, (state: LabEqDbsState, action) => ({
    ...state,
    crewList: action.payload,
    crewLoaded: true,
  })),

  on(LabEqActions.CrewLoadError, (state: LabEqDbsState, action) => ({
    ...state,
    crewList: [],
    errorOnCrewLoad: action.error,
    crewLoaded: false,
  })),

  on(LabEqActions.CrewCreated, (state: LabEqDbsState, action) => ({
    ...state,
    crewList: [...state.crewList, action.payload],
    createdCrew: action.payload,
    createdCrewId: action.payload.id,
  })),

  on(LabEqActions.CrewDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.crewList.filter((d) => d.id !== action.id);
    return {
      ...state,
      crewList: updatedList,
    };
  }),

  on(LabEqActions.CrewUpdated, (state: LabEqDbsState, action) => {
    const updatedList = state.crewList.filter((d) => d.id !== action.payload.id);
    return {
      ...state,
      crewList: [...updatedList, action.payload],
    };
  }),

  //BlendedRateTable
  on(LabEqActions.LoadBlendedRateTable, (state: LabEqDbsState, action) => ({
    ...state,
    blendedRateTablesLoaded: false,
  })),

  on(LabEqActions.BlendedRateTablesLoaded, (state: LabEqDbsState, action) => ({
    ...state,
    blendedRateTable: action.payload,
    blendedRateTablesLoaded: true,
  })),

  on(LabEqActions.BlendedRateTableLoadError, (state: LabEqDbsState, action) => ({
    ...state,
    blendedRateTable: [],
    errorOnBlendedRateLoad: action.error,
    blendedRateTablesLoaded: false,
  })),

  on(LabEqActions.BlendedRateTableCreated, (state: LabEqDbsState, action) => ({
    ...state,
    blendedRateTable: [...state.blendedRateTable, action.payload],
    createdBlendedRateTable: action.payload,
    createdBlendedRateTableId: action.payload.id,
  })),

  on(LabEqActions.BlendedRateTableDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.blendedRateTable.filter((d) => d.id !== action.id);
    return {
      ...state,
      blendedRateTable: updatedList,
    };
  }),

  on(LabEqActions.BlendedRateTableUpdated, (state: LabEqDbsState, action) => {
    const updatedList = state.blendedRateTable.filter((d) => d.id !== action.payload.id);
    return {
      ...state,
      blendedRateTable: [...updatedList, action.payload],
    };
  }),

  //RateTable
  on(LabEqActions.LoadRateTables, (state: LabEqDbsState, action) => ({
    ...state,
    rateTablesLoaded: false,
    updatedRateTableColumnFields: undefined,
  })),

  on(LabEqActions.RateTablesLoaded, (state: LabEqDbsState, action) => ({
    ...state,
    rateTablesList: action.payload,
    rateTablesLoaded: true,
    updatedRateTableColumnFields: undefined,
  })),

  on(LabEqActions.RateTablesLoadError, (state: LabEqDbsState, action) => ({
    ...state,
    rateTablesList: [],
    errorOnRateTableLoad: action.error,
    rateTablesLoaded: false,
  })),

  on(LabEqActions.SelectedRateTableIdChanged, (state: LabEqDbsState, action) => ({
    ...state,
    selectedRateTableId: action.id,
  })),

  on(LabEqActions.RateTableCreated, (state: LabEqDbsState, action) => ({
    ...state,
    rateTablesList: [...state.rateTablesList, action.payload],
    createdRateTable: action.payload,
    createdRateTableId: action.payload.id,
  })),

  on(LabEqActions.RateTableDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.rateTablesList.filter((d) => d.id !== action.id);
    return {
      ...state,
      rateTablesList: updatedList,
    };
  }),

  on(LabEqActions.RateTableUpdated, (state: LabEqDbsState, action) => {
    const updatedList = state.rateTablesList.filter((d) => d.id !== action.payload.id);
    return {
      ...state,
      rateTablesList: [...updatedList, action.payload],
      updatedRateTableColumnFields: action.payload,
    };
  }),

  //RateTable
  on(LabEqActions.LoadRateTableMembers, (state: LabEqDbsState, action) => {
    return {
      ...state,
      rateTableMembersLoaded: false,
      updatedRateTable: undefined,
      updatedRateTableColumnFields: undefined,
    };
  }),

  on(LabEqActions.RateTableMembersLoaded, (state: LabEqDbsState, action) => {
    return {
      ...state,
      rateTableMembersList: action.payload,
      rateTableMembersLoaded: true,
    };
  }),

  on(LabEqActions.RateTableMembersLoadError, (state: LabEqDbsState, action) => {
    return {
      ...state,
      rateTableMembersList: [],
      errorOnRateTableMembersLoad: action.error,
      rateTableMembersLoaded: false,
    };
  }),

  on(LabEqActions.RateTableMemberCreated, (state: LabEqDbsState, action) => {
    return {
      ...state,
      rateTableMembersList: [...state.rateTableMembersList, action.payload],
      createdRateTableMembers: action.payload,
      createdRateTableMembersId: action.payload.id,
    };
  }),

  on(LabEqActions.RateTableMembersDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.rateTableMembersList.filter((d) => !action.ids.includes(d.id));

    return {
      ...state,
      rateTableMembersList: updatedList,
    };
  }),

  on(LabEqActions.RateTableMemberUpdated, (state: LabEqDbsState, action) => {
    // const updatedList = state.rateTableMembersList.filter((d) => d.id !== action.payload.id);
    const updatedList = state.rateTableMembersList.filter((d) => !action.payload.find((p) => p.id == d.id));

    return {
      ...state,
      rateTableMembersList: [...updatedList, ...action.payload],
    };
  }),

  // Track in-flight base/user rate column operations so the UI can wait for the
  // final authoritative snapshot instead of rebuilding per intermediate response.
  on(
    LabEqActions.BaseRateColumnAdd,
    LabEqActions.BaseRateColumnRemove,
    LabEqActions.UserRateColumnAdd,
    LabEqActions.UserRateColumnRemove,
    (state: LabEqDbsState) => ({
      ...state,
      pendingColumnOps: state.pendingColumnOps + 1,
      columnOperationFailedInBatch: state.pendingColumnOps === 0 ? false : state.columnOperationFailedInBatch,
    })
  ),

  on(
    LabEqActions.BaseRateColumnAdded,
    LabEqActions.BaseRateColumnRemoved,
    LabEqActions.UserRateColumnAdded,
    LabEqActions.UserRateColumnRemoved,
    (state: LabEqDbsState) => ({
      ...state,
      pendingColumnOps: Math.max(0, state.pendingColumnOps - 1),
    })
  ),

  on(
    LabEqActions.BaseRateColumnAddError,
    LabEqActions.BaseRateColumnRemoveError,
    LabEqActions.UserRateColumnAddError,
    LabEqActions.UserRateColumnRemoveError,
    (state: LabEqDbsState) => ({
      ...state,
      pendingColumnOps: Math.max(0, state.pendingColumnOps - 1),
      columnOperationFailedInBatch: true,
    })
  ),

  on(
    LabEqActions.BaseRateColumnAdded,
    LabEqActions.BaseRateColumnRemoved,
    LabEqActions.UserRateColumnAdded,
    LabEqActions.UserRateColumnRemoved,
    (state: LabEqDbsState, action) => {
      const updatedList = state.rateTablesList.filter((d) => d.id !== action.payload.id);
      return {
        ...state,
        rateTablesList: [...updatedList, action.payload],
        updatedRateTable: action.payload,
        rateTableMembersLoaded: false,
      };
    }
  )
);

export function reducer(state: LabEqDbsState | undefined, action: Action) {
  return labEqDbReducer(state, action);
}
