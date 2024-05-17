/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { GlobalConstants, dialogMap } from '../../../../feature/src/lib/constants/global-constants';
import { Observable, of } from 'rxjs';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { FileOrFolder } from '../../../../feature/src/lib/models/fileOrFolder';
import {
  convertFileForlderItemsToTreeViewItems,
  convertFileOrFolderItemToTreeView,
  convertTreeViewItemToFileOrFolder,
} from '../file-folder.utils';
import { FittingTreeView } from 'libs/sysque/toolbelt/feature/src/lib/models/fitting-tree-view-vm';
import { DownloadFamiliesReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/models/download-families-return-codes';
import { ElectricalSettingsInformation } from 'libs/sysque/toolbelt/feature/src/lib/models/electrical-settings-information';
import { ElectricalSettingsStatusChanges } from 'libs/sysque/toolbelt/feature/src/lib/models/electrical-settings-return';
import { ElectricalSettingsShortcuts } from 'libs/sysque/toolbelt/feature/src/lib/models/electrical-settings-shortcuts';
import { ElectricalSettingsReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/models/electrical-settings-return-codes';
import { MenuItemProperties } from '../../../../feature/src/lib/models/menu-item-properties';
import { FittingDefaultReturnCodes } from '../../../../feature/src/lib/models/fitting-default-return-codes';
import { AddProjectReturnCodes } from '../../../../feature/src/lib/models/add-project-return-codes';
import { FittingEnableDisableReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/models/fitting-enable-disable-return-codes';
import { ProjectRecords } from 'libs/sysque/toolbelt/feature/src/lib/models/project-records';
import { AddProjectInfo } from '../../../../feature/src/lib/models/add-project-info';
import { DeleteItemReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/models/delete-item-return-codes';
import { DisplayUnit } from '@hcworkspace/sysque/toolbelt/feature';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { SystemManagerExportReturnCodes } from '@hcworkspace/sysque/shared/ui';
import { Param } from 'libs/sysque/toolbelt/feature/src/lib/components/add-family-information/add-family-information-types';


@Injectable({
  providedIn: 'root',
})
export class BackendService {
  popupRoutingValue = '';

  constructor(public messageHandler: DotNetRequestMessageService) {}

  public sendPopupRouting(route: string, width: number, height: number) {
    const values = Array.from(dialogMap.values());
    const keys = Array.from(dialogMap.keys());
    if (values.filter((v) => v === route).length > 0) {
      const routingKey = keys.find((key) => dialogMap.get(key) === route);
      this.popupRoutingValue = `dialog/${routingKey}`;
      this.messageHandler.sendRequest(GlobalConstants.OnToolBeltItemClick, [this.popupRoutingValue, width, height]);
    }
    return of('OK');
  }

  public onAddProjectClick(width: number, height: number): void {
    this.messageHandler.sendRequest(GlobalConstants.OnAddProjectClick, [width, height]);
  }

  onSystemManagerItemClick(route: string, width: number, height: number): void {
    this.messageHandler.sendRequest(GlobalConstants.OnSystemManagerItemClick, [route, width, height]);
  }

  public getDisplayUnits(): Observable<DisplayUnit> {
    const result = this.messageHandler.sendRequest(GlobalConstants.GET_DISPLAY_UNITS_METHOD_NAME) as DisplayUnit;
    return of(result);
  }

  public onShowWindow() {
    this.messageHandler.sendRequest(GlobalConstants.ShowWindow);
    return of(true);
  }

  public onCloseWindow() {
    this.messageHandler.sendRequest(GlobalConstants.OnCloseWindow);
  }

  public sendClosePopupAction() {
    this.messageHandler.sendRequest(GlobalConstants.OnClosePopupAction);
    return of('OK');
  }

  public getCurateGroups() {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetCurateGroups);
    return of(result);
  }

  public getInstallTypes() {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetInstallTypes);
    return of(result);
  }

  public getManufacturers() {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetManufacturers);
    return of(result);
  }

  public getProductTypes() {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetProductTypes);
    return of(result);
  }

  public getSubProductTypes() {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetSubProductTypes);
    return of(result);
  }

  public getMaterialTypes() {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetMaterialTypes);
    return of(result);
  }

  public selectionExists(): Observable<boolean> {
    const result = this.messageHandler.sendRequest(GlobalConstants.SelectionExists);
    return of(result as boolean);
  }

  public getConfigurationLocation(): Observable<string> {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetConfigurationLocation);
    return of(result as string);
  }

  public getTreeViewRootDirectory(): Observable<FittingTreeView[]> {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetTreeViewRootDirectory);
    return of(convertFileForlderItemsToTreeViewItems(result as FileOrFolder[]));
  }

  public updateTreeViewNodeOnExpansionChanged(treeViewItem: FittingTreeView): Observable<FittingTreeView> {
    const result = this.messageHandler.sendRequest(GlobalConstants.UpdateNodeOnExpansionChanged, [
      convertTreeViewItemToFileOrFolder(treeViewItem),
    ]);
    return of(convertFileOrFolderItemToTreeView(result as FileOrFolder));
  }

  public checkIfMissingFamilies(): DownloadFamiliesReturnCodes {
    const result = this.messageHandler.sendRequest(GlobalConstants.CheckMissingFamilies);
    return result as DownloadFamiliesReturnCodes;
  }

  public downloadMissingFamilies(): boolean {
    const result = this.messageHandler.sendRequest(GlobalConstants.DownloadMissingFamilies);
    return result as boolean;
  }

  public checkIfUnreferencedFamilies(system: string): DownloadFamiliesReturnCodes {
    const result = this.messageHandler.sendRequest(GlobalConstants.CheckUnreferencedFamilies, [system]);
    return result as DownloadFamiliesReturnCodes;
  }

  public downloadUnreferencedFamilies(system: string): boolean {
    const result = this.messageHandler.sendRequest(GlobalConstants.DownloadUnreferencedFamilies, [system]);
    return result as boolean;
  }

  // Apply ID
  public changeDialogDimensions(width: number, height: number) {
    this.messageHandler.sendRequest(GlobalConstants.ChangeDialogDimensions, [width, height]);
    return of('OK');
  }

  public validateSelection(): Observable<any> {
    const result = this.messageHandler.sendRequest(GlobalConstants.ValidateSelection);
    return of(result as any);
  }

  public applyButtonClick(id: string): Observable<any> {
    this.messageHandler.sendRequest(GlobalConstants.OnApplyButtonClick, [id]);
    return of('OK');
  }

  // Import schedule
  public changeDialogHeight(height: number) {
    this.messageHandler.sendRequest(GlobalConstants.ChangeHeight, [height]);
    return of('OK');
  }

  public changeHeightAndWidth(height: number, width: number): void {
    this.messageHandler.sendRequest(GlobalConstants.ChangeHeightAndWidth, [height, width]);
  }

  public browseClick(): Observable<any> {
    const result = this.messageHandler.sendRequest(GlobalConstants.OnBrowseClick);
    return of(result as string);
  }

  public importScheduleClick(scheduleName: string): Observable<any> {
    this.messageHandler.sendRequest(GlobalConstants.OnImportClick, [scheduleName]);
    return of('OK');
  }

  // Electrical settings
  public getElectricalSystemsInformation(): Observable<ElectricalSettingsInformation> {
    const result = this.messageHandler.sendRequest(GlobalConstants.LoadSystem);
    return of(result.result as ElectricalSettingsInformation);
  }

  public getElectricalShortcutsModifiersInformation(): Observable<ElectricalSettingsShortcuts> {
    const result = this.messageHandler.sendRequest(GlobalConstants.LoadSystemModifiersKeys);
    return of(result.result as ElectricalSettingsShortcuts);
  }

  public onApplyClick(
    electricalSettings: ElectricalSettingsInformation
  ): Observable<ElectricalSettingsStatusChanges[]> {
    const result = this.messageHandler.sendRequest(GlobalConstants.OnApplyShortcutsClick, [electricalSettings]);
    return of(result.result as ElectricalSettingsStatusChanges[]);
  }

  public onApplyPreferencesClick(electricalSettings: ElectricalSettingsInformation): void {
    this.messageHandler.sendRequest(GlobalConstants.OnApplyPreferencesClick, [electricalSettings]);
  }

  public checkInvalidShortcutsOnOpening(): Observable<ElectricalSettingsReturnCodes> {
    const result = this.messageHandler.sendRequest(GlobalConstants.CheckInvalidShortcuts);
    return of(result as ElectricalSettingsReturnCodes);
  }

  public getProjectsList(): Observable<ProjectRecords[]> {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetProjectsList);
    return of(result as ProjectRecords[]);
  }

  public addProject(addProjectInfo: AddProjectInfo): AddProjectReturnCodes {
    const result = this.messageHandler.sendRequest(GlobalConstants.AddProject, [addProjectInfo]);
    return result as AddProjectReturnCodes;
  }

  // Right click menu logic
  public downloadFitting(itemId: string): boolean {
    const result = this.messageHandler.sendRequest(GlobalConstants.DownloadFitting, [itemId]);
    return result as boolean;
  }

  public setRemoveDefaultFitting(menuItemFitting: MenuItemProperties, isDefault: boolean): FittingDefaultReturnCodes {
    const result = this.messageHandler.sendRequest(GlobalConstants.SetRemoveDefaultFitting, [
      menuItemFitting,
      isDefault,
    ]);
    return result as FittingDefaultReturnCodes;
  }

  public enableDisableFitting(menuItemFitting: MenuItemProperties): FittingEnableDisableReturnCodes {
    const result = this.messageHandler.sendRequest(GlobalConstants.EnableDisableFitting, [menuItemFitting]);
    return result as FittingEnableDisableReturnCodes;
  }

  public deleteItem(menuItemProperties: MenuItemProperties): DeleteItemReturnCodes {
    const result = this.messageHandler.sendRequest(GlobalConstants.DeleteItem, [menuItemProperties]);
    return result as DeleteItemReturnCodes;
  }

  // System Manager
  public getVisibleInvisibleSystems(): Observable<SystemInfo[]> {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetVisibleInvisibleSystems);
    return of(result as SystemInfo[]);
  }

  public onExportButtonClicked(selectedSystems: string[]): Observable<SystemManagerExportReturnCodes> {
    const result = this.messageHandler.sendRequest(GlobalConstants.OnExportButtonClicked, [selectedSystems]);
    return of(result as SystemManagerExportReturnCodes);
  }

  public readParametersFromDocument(selectedCategory: string): Observable<Param[]> {
    const result = this.messageHandler.sendRequest(GlobalConstants.ReadParametersFromDocument, [selectedCategory]);
    return of(result);
  }
}
