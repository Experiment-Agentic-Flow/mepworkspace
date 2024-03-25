/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatMap, map, switchMap } from 'rxjs/operators';
import {
  InitializeHangerSpecifications, InitializeHangerSpecificationsSuccess, InitializeSystemInfo, InitializeSystemInfoSuccess, InitializeToolbeltAccordionGroups,
  InitializeToolbeltAccordionGroupsSuccess, UpdateSystemInfo, UpdateSystemInfoSuccess, getCategoryListAction, getCategoryListActionSuccess,
  getFittingsListAction, getFittingsListActionSuccess, sendClosePopupAction, sendClosePopupActionSuccess, sendPopupRoutingAction, sendPopupRoutingActionSuccess,
  InitializeRootPath, InitializeRootPathSuccess, initializeProjectListSuccess, initializeProjectList, initializeWireFillList, initializeWireFillListSuccess,
  getProcessFittingStatus, getProcessFittingStatusSuccess, checkPanelSystem, checkPanelSystemSuccess, InitializePanelList, InitializePanelListSuccess,
  getDockableCircuitListSuccess, getDockableCircuitList, updateIsClearance, updateIsClearanceSuccess, updateOnlyFitting, updateOnlyFittingSuccess, updateIsHangerNeeded, 
  updateIsHangerNeededSuccess, CheckInvalidShortcuts, CheckInvalidShortcutsSuccess, GetHangerAndClearanceValuesSuccess, GetHangerAndClearanceValues, 
  GetConfigurationLocation, GetConfigurationLocationSuccess, GetProjectsListSuccess, onAddProjectClickActionSuccess, onAddProjectClickAction, GetProjectsList,
} from './toolbelt.actions';

import { BackendService, DataInitializerService } from '../../../../utils/src';
import { BooleanObject } from '../models/boolean-object';
import { ElectricalSettingsReturnCodes } from '../models/electrical-settings-return-codes';
import { of } from 'rxjs';

@Injectable()
export class ToolbeltEffects {
  constructor(private readonly actions$: Actions, private dataInitializerService: DataInitializerService, private backendService: BackendService) { }

  InitializeToolbeltAccordionGroups$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeToolbeltAccordionGroups),
      concatMap(() =>
        this.dataInitializerService
          .InitializeToolbeltAccordionGroupsFromJson()
          .pipe(map((data) => InitializeToolbeltAccordionGroupsSuccess({ accordionGroups: data })))
      )
    );
  });

  InitializeSystemInfo$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeSystemInfo),
      concatMap(() =>
        this.dataInitializerService
          .InitializeSystemInfo()
          .pipe(map((data) => InitializeSystemInfoSuccess({ systemInfo: data })))
      )
    );
  });

  GetProjectsList$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(GetProjectsList),
      concatMap(() =>
        this.backendService
          .getProjectsList()
          .pipe(map((data) => data && GetProjectsListSuccess({ projectList: data })))
      )
    );
  });

  UpdateSystemInfo$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(UpdateSystemInfo),
      concatMap(() =>
        this.dataInitializerService
          .UpdateSystemInfo()
          .pipe(map((data) => UpdateSystemInfoSuccess({ systemInfo: data })))
      )
    );
  });

  InitializeHangerSpecifications$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeHangerSpecifications),
      concatMap(() =>
        this.dataInitializerService
          .InitializeHangerSpecificationFromJson()
          .pipe(map((data) => InitializeHangerSpecificationsSuccess({ hangerSpecifications: data })))
      )
    );
  });

  SendPopupRoutingAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(sendPopupRoutingAction),
      concatMap((action) =>
        this.backendService
          .sendPopupRouting(action.route, action.width, action.height)
          .pipe(map((data) => data && sendPopupRoutingActionSuccess({ response: data })))
      )
    );
  });

  OnAddProjectClickAction$ = createEffect(() => this.actions$.pipe(
    ofType(onAddProjectClickAction),
    concatMap((action) => {
      this.backendService.onAddProjectClick(action.width, action.height);
      return of(onAddProjectClickActionSuccess());
    })
  ));

  CategoryListAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(getCategoryListAction),
      concatMap((action) =>
        this.dataInitializerService
          .InitializeCategoryList(action.systemName)
          .pipe(map((data) => data && getCategoryListActionSuccess({ categoryList: data })))
      )
    );
  });

  SendClosePopupAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(sendClosePopupAction),
      concatMap(() =>
        this.backendService
          .sendClosePopupAction()
          .pipe(map((data) => data && sendClosePopupActionSuccess({ response: data })))
      )
    );
  });

  RootPath$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeRootPath),
      concatMap(() =>
        this.dataInitializerService
          .InitializeRootPath()
          .pipe(map((data) => InitializeRootPathSuccess({ filePath: data })))
      )
    );
  });

  FittingsListAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(getFittingsListAction),
      concatMap((action) =>
        this.dataInitializerService
          .InitializeFittingsList(action.systemName, action.category)
          .pipe(map((data) => data && getFittingsListActionSuccess({ fittingsList: data })))
      )
    );
  });

  ProjectListAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(initializeProjectList),
      concatMap((action) =>
        this.dataInitializerService
          .InitializeProjectList(action.systemName)
          .pipe(map((data) => data && initializeProjectListSuccess({ projectList: data })))
      )
    );
  });

  WireFillListAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(initializeWireFillList),
      concatMap((action) =>
        this.dataInitializerService
          .InitializeWireList(action.projectName,action.categoryName)
          .pipe(map((data) => data && initializeWireFillListSuccess({ wireFillList: data })))
      )
    );
  });

  ProcessFittingStatusAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(getProcessFittingStatus),
      concatMap(() =>
        this.dataInitializerService
          .getProcessStatus()
          .pipe(map((data: BooleanObject) => data && getProcessFittingStatusSuccess({ status: data })))
      )
    );
  });

  GetSystemTypeAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(checkPanelSystem),
      concatMap((action) =>
        this.dataInitializerService
          .CheckPanelSystem(action.systemName)
          .pipe(map((data: BooleanObject) => data && checkPanelSystemSuccess({ isPanelType: data })))
      )
    );
  });

  GetPanelListAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializePanelList),
      concatMap(() =>
        this.dataInitializerService
          .getDockPanelList()
          .pipe(map((data) => data && InitializePanelListSuccess({ dockPanelList: data })))
      )
    );
  });

  GetCircuitListAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(getDockableCircuitList),
      concatMap((action) =>
        this.dataInitializerService
          .getCircuitList(action.projectName, action.panelName)
          .pipe(map((data) => data && getDockableCircuitListSuccess({ circuitList: data })))
      )
    );
  });

  GetHangerAndClearanceValuesAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(GetHangerAndClearanceValues),
      concatMap((action) =>
        this.dataInitializerService
          .getHangerAndClearanceValues(action.systemName)
          .pipe(map((data) => data && GetHangerAndClearanceValuesSuccess({ itemList: data })))
      )
    );
  });

  UpdateHangerNeededAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(updateIsHangerNeeded),
      concatMap((action) =>
        this.dataInitializerService
          .updateHangerNeeded(action.systemName, action.isChecked)
          .pipe(map((data: BooleanObject) => data && updateIsHangerNeededSuccess({ isHangerUpdated: data })))
      )
    );
  });

  UpdateClearanceAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(updateIsClearance),
      concatMap((action) =>
        this.dataInitializerService
          .updateClearance(action.systemName, action.isChecked)
          .pipe(map((data: BooleanObject) => data && updateIsClearanceSuccess({ isClearanceUpdated: data })))
      )
    );
  });

  UpdateOnlyFittingAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(updateOnlyFitting),
      switchMap((action) =>
        this.dataInitializerService
          .updateOnlyFitting(action.categoryName, action.isChecked)
          .pipe(map((data: BooleanObject) => data && updateOnlyFittingSuccess({ isOnlyFittingUpdated: data })))
      )
    );
  });

  CheckInvalidShortcut$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(CheckInvalidShortcuts),
      concatMap(() =>
        this.backendService
          .checkInvalidShortcutsOnOpening()
          .pipe(map((data: ElectricalSettingsReturnCodes) => CheckInvalidShortcutsSuccess({ invalidShortcut: data }))))
    )
  });

  GetConfigurationLocation$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(GetConfigurationLocation),
      concatMap(() =>
        this.backendService
          .getConfigurationLocation()
          .pipe(map((data) => GetConfigurationLocationSuccess({ configurationLocation: data })))
      )
    );
  });
}