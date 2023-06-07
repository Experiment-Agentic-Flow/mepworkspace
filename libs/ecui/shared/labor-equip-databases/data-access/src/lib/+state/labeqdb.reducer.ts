// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqDbDto } from '../models/dto/labeqdbdto';
import * as LabEqActions from './labeqdb.actions';
import { Action, createReducer, on } from '@ngrx/store';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { LabEqBlendedRateTableDto } from '../models/dto/labeqblendedratetabledto';
import { LabEqRateTableDto } from '../models/dto/labeqratetabledto';
import { LabEqRateTableMemberDto } from '../models/dto/labeqratetablememberdto';

export const LABEQDBS_FEATURE_KEY = 'labeqdb';

export interface LabEqDbsState {
  laborDatabases: LabEqDbDto[]; // list of LabEqDbs; analogous to a sql normalized table
  loadedLaborDatabases: boolean; // has the LabEqDbs list been loaded
  databaseError?: any; // last known error (if any)
  selectedDbId: string;
  selectedRateTableId: string;
  createdDb?: LabEqDbDto;
  createdDbId?: string | number;
  updatedDb?: LabEqDbDto;
  updatedError?: { LabEqDb: LabEqDbDto, error: string };
  duplicatedId?: string;
  duplicated?: LabEqDbDto;
  restoredLabEqDb?: LabEqDbDto;
  restoredLabEqDbId?: string;
  deletedLabEqDbId?: string;
  trades: LabEqTradeDto[];
  loadedTrades: boolean;
  createdTrade: LabEqTradeDto;
  createdTradeId?: string | number;
  errorOnTrades?: any;
  updatedTrade: LabEqTradeDto;
  updatedTradeError?: { LabEqTrade: LabEqTradeDto, error: string };
  deletedTradeId: string;
  /** CREW */
  crewList: LabEqCrewDto[];
  crewLoaded: boolean;
  errorOnCrewLoad?: any;
  createdCrew?: LabEqCrewDto;
  createdCrewId?: string | number;
  updatedCrew?: LabEqCrewDto;
  updatedCrewError?: { LabEqCrew: LabEqCrewDto, error: string };
  deletedCrewId?: string;
  //BlendedRateTable
  blendedRateTable:LabEqBlendedRateTableDto[];
  blendedRateTablesLoaded:boolean;
  createdBlendedRateTable:LabEqBlendedRateTableDto;
  createdBlendedRateTableId?:string;
  errorOnBlendedRateTable?: any;
  updatedBlendedRateTable: LabEqBlendedRateTableDto;
  updatedBlendedRateTableError?: { LabEqBlendedRateTable: LabEqBlendedRateTableDto, error: string };
  deletedBlendedRateTableId?: string;
  /** RATETABLE */
  rateTablesList: LabEqRateTableDto[];
  rateTablesLoaded: boolean;
  errorOnRateTableLoad?: any;
  createdRateTable?: LabEqRateTableDto;
  createdRateTableId?: string | number;
  updatedRateTable?: LabEqRateTableDto;
  updatedRateTableColumnFields?: LabEqRateTableDto;
  updatedRateTableError?: { LabEqRateTable: LabEqRateTableDto, error: string };
  deletedRateTableId?: string;

  /** RATETABLEMEMBERS */
  rateTableMembersList: LabEqRateTableMemberDto[];
  rateTableMembersLoaded: boolean;
  errorOnRateTableMembersLoad?: any;
  createdRateTableMember?: LabEqRateTableMemberDto;
  createdRateTableMemberId?: string | number;
  updatedRateTableMember?: LabEqRateTableMemberDto;
  updatedRateTableMemberError?: { LabEqRateTableMember: LabEqRateTableMemberDto, error: string };
  deletedRateTableMemberId?: string;
}

export interface LabEqDbsStatePartialState {
  readonly [LABEQDBS_FEATURE_KEY]: LabEqDbsState;
}

export interface LabEqDbsPartialState {
  readonly [LABEQDBS_FEATURE_KEY]: LabEqDbsState;
}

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
  blendedRateTablesLoaded:false,
  createdBlendedRateTable:undefined,
  createdBlendedRateTableId:undefined,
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
    ...initialLabEqDbState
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
    createdDbId: action.payload.id
  })),

  on(LabEqActions.LabEqDbDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.laborDatabases.filter((d) => d.id !== action.id);
    return {
      ...state,
      laborDatabases: updatedList
    };
  }),

  on(LabEqActions.LabEqDbUpdated, (state: LabEqDbsState, action) => {
    const updatedList = state.laborDatabases.filter((d) => d.id !== action.payload.id);
    return {
      ...state,
      laborDatabases: [...updatedList, action.payload]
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
    deletedTradeId: undefined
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
    createdTradeId: action.payload.id
  })),
  on(LabEqActions.TradeDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.trades.filter((d) => d.id !== action.id);
    return {
      ...state,
      trades: updatedList,
      deletedTradeId: action.id
    };
  }),

  on(LabEqActions.TradeUpdated, (state: LabEqDbsState, action) => {
    const updatedList = state.trades.filter((d) => d.id !== action.payload.id);
    return {
      ...state,
      trades: [...updatedList, action.payload]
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
    createdCrewId: action.payload.id
  })),

  on(LabEqActions.CrewDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.crewList.filter((d) => d.id !== action.id);
    return {
      ...state,
      crewList: updatedList
    };
  }),

  on(LabEqActions.CrewUpdated, (state: LabEqDbsState, action) => {
    const updatedList = state.crewList.filter((d) => d.id !== action.payload.id);
    return {
      ...state,
      crewList: [...updatedList, action.payload]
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
    createdBlendedRateTableId: action.payload.id
  })),

  on(LabEqActions.BlendedRateTableDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.blendedRateTable.filter((d) => d.id !== action.id);
    return {
      ...state,
      blendedRateTable: updatedList
    };
  }),

  on(LabEqActions.BlendedRateTableUpdated, (state: LabEqDbsState, action) => {
    const updatedList = state.blendedRateTable.filter((d) => d.id !== action.payload.id);
    return {
      ...state,
      blendedRateTable: [...updatedList, action.payload]
    };
  }),

  //RateTable
  on(LabEqActions.LoadRateTables, (state: LabEqDbsState, action) => ({
    ...state,
    rateTablesLoaded: false,
    updatedRateTableColumnFields: undefined
  })),

  on(LabEqActions.RateTablesLoaded, (state: LabEqDbsState, action) => ({
    ...state,
    rateTablesList: action.payload,
    rateTablesLoaded: true,
    updatedRateTableColumnFields: undefined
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
    createdRateTableId: action.payload.id
  })),

  on(LabEqActions.RateTableDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.rateTablesList.filter((d) => d.id !== action.id);
    return {
      ...state,
      rateTablesList: updatedList
    };
  }),

  on(LabEqActions.RateTableUpdated, (state: LabEqDbsState, action) => {
    const updatedList = state.rateTablesList.filter((d) => d.id !== action.payload.id);
    return {
      ...state,
      rateTablesList: [...updatedList, action.payload],
      updatedRateTableColumnFields: action.payload
    };
  }),

  //RateTable
  on(LabEqActions.LoadRateTableMembers, (state: LabEqDbsState, action) => {
    return {
      ...state,
      rateTableMembersLoaded: false,
      updatedRateTable: undefined,
      updatedRateTableColumnFields: undefined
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
    }
  }),

  on(LabEqActions.RateTableMemberCreated, (state: LabEqDbsState, action) => {
    return {
      ...state,
      rateTableMembersList: [...state.rateTableMembersList, action.payload],
      createdRateTableMembers: action.payload,
      createdRateTableMembersId: action.payload.id
    }
  }),

  on(LabEqActions.RateTableMembersDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.rateTableMembersList.filter((d) => !action.ids.includes(d.id));

    return {
      ...state,
      rateTableMembersList: updatedList
    };
  }),

  on(LabEqActions.RateTableMemberUpdated, (state: LabEqDbsState, action) => {
    // const updatedList = state.rateTableMembersList.filter((d) => d.id !== action.payload.id);
    const updatedList = state.rateTableMembersList.filter((d) => !action.payload.find(p=> p.id == d.id));

    return {
      ...state,
      rateTableMembersList: [...updatedList, ...action.payload]
    };
  }),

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
        rateTableMembersLoaded: false
      };
    }
  )
);


export function reducer(state: LabEqDbsState | undefined, action: Action) {
  return labEqDbReducer(state, action);
}
