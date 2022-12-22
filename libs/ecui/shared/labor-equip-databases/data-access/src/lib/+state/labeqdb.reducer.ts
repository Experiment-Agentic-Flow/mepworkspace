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
  selectedRatetableId: string;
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
  deletedTradeId?: string;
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
  blendedRateTableLoaded:boolean;
  createdBlendedRateTable:LabEqBlendedRateTableDto;
  createdBlendedRateTableId?:string;
  errorOnBlendedRateTable?: any;
  updatedBlendedRateTable: LabEqBlendedRateTableDto;
  updatedBlendedRateTableError?: { LabEqBlendedRateTable: LabEqBlendedRateTableDto, error: string };
  deletedBlendedRateTableId?: string;
  /** RATETABLE */
  ratetablesList: LabEqRateTableDto[];
  ratetablesLoaded: boolean;
  errorOnRatetableLoad?: any;
  createdRatetable?: LabEqRateTableDto;
  createdRatetableId?: string | number;
  updatedRatetable?: LabEqRateTableDto;
  updatedRatetableError?: { LabEqRatetable: LabEqRateTableDto, error: string };
  deletedRatetableId?: string;

  /** RATETABLEMEMBERS */
  ratetableMembersList: LabEqRateTableMemberDto[];
  ratetableMembersLoaded: boolean;
  errorOnRatetableMembersLoad?: any;
  createdRatetableMember?: LabEqRateTableMemberDto;
  createdRatetableMemberId?: string | number;
  updatedRatetableMember?: LabEqRateTableMemberDto;
  updatedRatetableMemberError?: { LabEqRatetableMember: LabEqRateTableMemberDto, error: string };
  deletedRatetableMemberId?: string;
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
  selectedRatetableId: undefined,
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
  blendedRateTableLoaded:false,
  createdBlendedRateTable:undefined,
  createdBlendedRateTableId:undefined,
  errorOnBlendedRateTable: undefined,
  updatedBlendedRateTable: undefined,
  updatedBlendedRateTableError: undefined,
  deletedBlendedRateTableId: undefined,

  /** RATETABLE */
  ratetablesList: [],
  ratetablesLoaded: false,
  errorOnRatetableLoad: undefined,
  createdRatetable: undefined,
  createdRatetableId: undefined,
  updatedRatetable: undefined,
  updatedRatetableError: undefined,
  deletedRatetableId: undefined,

  /** RATETABLEMEMBERS */
  ratetableMembersList: [],
  ratetableMembersLoaded: false,
  errorOnRatetableMembersLoad: undefined,
  createdRatetableMember: undefined,
  createdRatetableMemberId: undefined,
  updatedRatetableMember: undefined,
  updatedRatetableMemberError: undefined,
  deletedRatetableMemberId: undefined,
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
      trades: updatedList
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
    blendedRateTableLoaded: false,
  })),
  
  on(LabEqActions.BlendedRateTableLoaded, (state: LabEqDbsState, action) => ({
    ...state,
    blendedRateTable: action.payload,
    blendedRateTableLoaded: true,
  })),

  on(LabEqActions.BlendedRateTableLoadError, (state: LabEqDbsState, action) => ({
    ...state,
    blendedRateTable: [],
    errorOnBlendedRateLoad: action.error,
    blendedRateTableLoaded: false,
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

  //Ratetable
  on(LabEqActions.LoadRatetables, (state: LabEqDbsState, action) => ({
    ...state,
    ratetablesLoaded: false,
  })),

  on(LabEqActions.RatetablesLoaded, (state: LabEqDbsState, action) => ({
    ...state,
    ratetablesList: action.payload,
    ratetablesLoaded: true,
  })),

  on(LabEqActions.RatetablesLoadError, (state: LabEqDbsState, action) => ({
    ...state,
    ratetablesList: [],
    errorOnRatetableLoad: action.error,
    ratetablesLoaded: false,
  })),

  on(LabEqActions.SelectedRatetableIdChanged, (state: LabEqDbsState, action) => ({
    ...state,
    selectedRatetableId: action.id,
  })),

  on(LabEqActions.RatetableCreated, (state: LabEqDbsState, action) => ({
    ...state,
    ratetablesList: [...state.ratetablesList, action.payload],
    createdRatetable: action.payload,
    createdRatetableId: action.payload.id
  })),

  on(LabEqActions.RatetableDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.ratetablesList.filter((d) => d.id !== action.id);
    return {
      ...state,
      ratetablesList: updatedList
    };
  }),

  on(LabEqActions.RatetableUpdated, (state: LabEqDbsState, action) => {
    const updatedList = state.ratetablesList.filter((d) => d.id !== action.payload.id);
    return {
      ...state,
      ratetablesList: [...updatedList, action.payload]
    };
  }),

  //Ratetable
  on(LabEqActions.LoadRatetableMembers, (state: LabEqDbsState, action) => ({
    ...state,
    ratetableMembersLoaded: false,
  })),

  on(LabEqActions.RatetableMembersLoaded, (state: LabEqDbsState, action) => ({
    ...state,
    ratetableMembersList: action.payload,
    ratetableMembersLoaded: true,
  })),

  on(LabEqActions.RatetableMembersLoadError, (state: LabEqDbsState, action) => ({
    ...state,
    ratetableMembersList: [],
    errorOnRatetableMembersLoad: action.error,
    ratetableMembersLoaded: false,
  })),

  on(LabEqActions.RatetableMembersCreated, (state: LabEqDbsState, action) => ({
    ...state,
    ratetableMembersList: [...state.ratetableMembersList, action.payload],
    createdRatetableMembers: action.payload,
    createdRatetableMembersId: action.payload.id
  })),

  on(LabEqActions.RatetableMembersDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.ratetableMembersList.filter((d) => !action.ids.includes(d.id));

    return {
      ...state,
      ratetableMembersList: updatedList
    };
  }),

  on(LabEqActions.RatetableMembersUpdated, (state: LabEqDbsState, action) => {
    const updatedList = state.ratetableMembersList.filter((d) => d.id !== action.payload.id);
    return {
      ...state,
      ratetableMembersList: [...updatedList, action.payload]
    };
  }),

);


export function reducer(state: LabEqDbsState | undefined, action: Action) {
  return labEqDbReducer(state, action);
}
