/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { DistributionPreferences } from '../models/distribution-preferences.model';
import { Table } from '../models/table.model';

export const InitDistribution = createAction(
  '[HangersInitialize] InitDistribution'
);

export const InitPreferences = createAction(
  '[HangersInitialize] InitPreferences'
);

export const InitPreferencesSuccess = createAction(
  '[HangersInitialize] InitPreferencesSuccess',
  props<{
    distributionPreferences: DistributionPreferences;
  }>()
);

export const InitTable = createAction(
  '[HangersInitialize] InitTable',
  props<{
    tableId: string;
  }>()
);

export const InitTableSuccess = createAction(
  '[HangersInitialize] InitTableSuccess',
  props<{
    table: Table;
  }>()
);

export const InitTables = createAction(
  '[HangersInitialize] InitTables'
);

export const InitTablesSuccess = createAction(
  '[HangersInitialize] InitTablesSuccess',
  props<{
    tables: Table[];
  }>()
);

export const InitDistributionFailure = createAction(
  '[HangersInitialize] InitDistributionFailure',
  props<{ nullParams: Array<string> }>()
);

export const InitDistributionSuccess = createAction(
  '[HangersInitialize] InitDistributionSuccess',
  props<{
    distributionKey: string;
    platformURL: string;
  }>()
);

export const InitPlaceDistributionSuccess = createAction(
  '[HangersInitialize] InitDistributionSuccess',
  props<{
    accessToken: string;
    sessionId: string;
    spinnerLabel: string;
    spinnerVisible: boolean
  }>()
);

export const InitDistributionNoAction = createAction('[HangersInitialize] InitDistributionNoAction');

export const UpdateValidSelection = createAction(
  '[HangersInitialize] UpdateValidSelection',
  props<{
    validSelection:boolean;
  }>()
);

export const UpdateEqualDistance = createAction(
  '[HangersInitialize] UpdateEqualDistance',
  props<{
    useEqualDistance:boolean;
  }>()
);

export const UpdateDistanceFromFitting = createAction(
  '[HangersInitialize] UpdateDistanceFromFitting',
  props<{
    distance:number;
  }>()
);

export const UpdateTableId = createAction(
  '[HangersInitialize] UpdateTableId',
  props<{
    tableId:string;
  }>()
);