// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqDbDto } from '../models/dto/labeqdbdto';
import * as LabEqActions from './labeqdb.actions';
import { Action, createReducer, on } from '@ngrx/store';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';

export const LABEQDBS_FEATURE_KEY = 'labeqdb';

export interface LabEqDbsState {
  laborDatabases: LabEqDbDto[]; // list of LabEqDbs; analogous to a sql normalized table
  loadedLaborDatabases: boolean; // has the LabEqDbs list been loaded
  databaseError?: any; // last known error (if any)
  selectedDbId: string;
  createdDb?: LabEqDbDto;
  createdDbId?: string | number;
  updatedDb?: LabEqDbDto;
  updatedError?: { LabEqDb: LabEqDbDto, error: string };
  duplicatedId?: string;
  duplicated?: LabEqDbDto;
  restoredLabEqDb?: LabEqDbDto;
  restoredLabEqDbId?: string;
  deletedLabEqDbId?: string;
  trades:LabEqTradeDto[];
  loadedTrades:boolean;
  createdTrade:LabEqTradeDto;
  createdTradeId?:string|number;
  errorOnTrades?: any;
  updatedTrade: LabEqTradeDto;
  updatedTradeError?: { LabEqTrade: LabEqTradeDto, error: string };
  deletedTradeId?: string;


  /** CREW */
  crewList: LabEqCrewDto[]; 
  crewLoaded: boolean;
  errorOnCrewLoad?: any;
  selectedCrewId: string;
  createdCrew?: LabEqCrewDto;
  createdCrewId?: string | number;
  updatedCrew?: LabEqCrewDto;
  updatedCrewError?: { LabEqDb: LabEqCrewDto, error: string };
  deletedCrewId?: string;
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
  createdDbId: undefined,
  createdDb: undefined,

  restoredLabEqDb: undefined,
  restoredLabEqDbId: undefined,
  deletedLabEqDbId: undefined,
  duplicatedId: undefined,
  duplicated: undefined,
  updatedDb: undefined,
  updatedError: undefined,
  trades:[],
  loadedTrades:false,
  createdTrade:undefined,
  createdTradeId:undefined,
  errorOnTrades: undefined,
  updatedTrade: undefined,
  updatedTradeError: undefined,

  /** CREW */
  crewList: [], 
  crewLoaded: false,
  errorOnCrewLoad: undefined,
  selectedCrewId: undefined,
  createdCrew: undefined,
  createdCrewId: undefined,
  updatedCrew: undefined,
  updatedCrewError: undefined,
  deletedCrewId: undefined,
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
   on(LabEqActions.LoadTrades,(state: LabEqDbsState,action)=>({
    ...state,
    loadedTrades:false,
  })),

  on(LabEqActions.TradesLoaded, (state:LabEqDbsState,action)=>({
    ...state,
    trades:action.payload,
    loadedTrades:true,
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
    createdTrade:action.payload,
    createdTradeId:action.payload.id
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

  // /** ********************************************************************* ******************
  // |   *                          CREW REDUCER BEGIN                                      *   |
  // *** ********************************************************************* *****************/
  on(LabEqActions.LoadLabEqCrew, (state: LabEqDbsState, action) => ({
    ...state,
    loadedLaborDatabases: false,
  })),

  on(LabEqActions.LabEqCrewLoaded, (state: LabEqDbsState, action) => ({
    ...state,
    crewList: action.payload,
    crewLoaded: true,
  })),

  on(LabEqActions.LabEqCrewLoadError, (state: LabEqDbsState, action) => ({
    ...state,
    crewList: [],
    errorOnCrewLoad: action.error,
    crewLoaded: true,
  })),

  on(LabEqActions.LabEqCrewCreated, (state: LabEqDbsState, action) => ({
    ...state,
    crewList: [...state.crewList, action.payload],
    createdCrew: action.payload,
    createdCrewId: action.payload.id
  })),

  on(LabEqActions.LabEqCrewDeleted, (state: LabEqDbsState, action) => {
    const updatedList = state.crewList.filter((d) => d.id !== action.id);
    return {
      ...state,
      crewList: updatedList
    };
  }),

  on(LabEqActions.LabEqCrewUpdated, (state: LabEqDbsState, action) => {
    const updatedList = state.crewList.filter((d) => d.id !== action.payload.id);
    return {
      ...state,
      crewList: [...updatedList, action.payload]
    };
  }),

  on(LabEqActions.SelectedCrewIdChanged, (state: LabEqDbsState, action) => ({
    ...state,
    selectedCrewId: action.id,
  })),
  );

  // /** ********************************************************************* ******************
  // |   *                          CREW REDUCER END                                        *   |
  // *** ********************************************************************* *****************/

);

export function reducer(state: LabEqDbsState | undefined, action: Action) {
  return labEqDbReducer(state, action);
}
