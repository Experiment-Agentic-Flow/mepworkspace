/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { GlobalConstants, dialogMap } from '../../../../feature/src/lib/constants/global-constants';
import { Observable, of } from 'rxjs';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { FileOrFolder } from '../../../../feature/src/lib/models/fileOrFolder';
import { convertFileForlderItemsToTreeViewItems, convertFileOrFolderItemToTreeView, convertTreeViewItemToFileOrFolder } from '../file-folder.utils';
import { FittingTreeView } from 'libs/sysque/toolbelt/feature/src/lib/models/fitting-tree-view-vm';
import { DownloadFamiliesReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/models/download-families-return-codes';
import { ElectricalSettingsInformation } from 'libs/sysque/toolbelt/feature/src/lib/models/electrical-settings-information';
import { ElectricalSettingsStatusChanges } from 'libs/sysque/toolbelt/feature/src/lib/models/electrical-settings-return';
import { ElectricalSettingsShortcuts } from 'libs/sysque/toolbelt/feature/src/lib/models/electrical-settings-shortcuts';
import { ElectricalSettingsReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/models/electrical-settings-return-codes';
import { MenuItemsFittingsConfig } from '../../../../data-access/src/lib/domain/menu-items-fittings-config';
import { SetRemoveDefaultReturnCodes } from '../../../../feature/src/lib/models/set-remove-default-return-codes';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';

@Injectable({
  providedIn: 'root',
})
export class BackendService {
  popupRoutingValue = '';

  constructor(public messageHandler: DotNetRequestMessageService) { }

  sendPopupRouting(route: string, width: number, height: number) {
    const values = Array.from(dialogMap.values());
    const keys = Array.from(dialogMap.keys());
    if (values.filter((v) => v === route).length > 0) {
      const routingKey = keys.find((key) => dialogMap.get(key) === route);
      this.popupRoutingValue = `dialog/${routingKey}`;
      this.messageHandler.sendRequest('OnToolBeltItemClick', [this.popupRoutingValue, width, height]);
    }
    return of('OK');
  }

  onShowWindow() {
    this.messageHandler.sendRequest('ShowWindow');
    return of(true);
  }

  onCloseWindow() {
    this.messageHandler.sendRequest('OnCloseWindow');
  }

  sendClosePopupAction() {
    this.messageHandler.sendRequest('OnClosePopupAction');
    return of('OK');
  }

  getCurateGroups() {
    const result = this.messageHandler.sendRequest('GetCurateGroups');
    return of(result);
  }

  getInstallTypes() {
    const result = this.messageHandler.sendRequest('GetInstallTypes');
    return of(result);
  }

  getManufacturers() {
    const result = this.messageHandler.sendRequest('GetManufacturers');
    return of(result);
  }

  getProductTypes() {
    const result = this.messageHandler.sendRequest('GetProductTypes');
    return of(result);
  }

  getSubProductTypes() {
    const result = this.messageHandler.sendRequest('GetSubProductTypes');
    return of(result);
  }

  getMaterialTypes() {
    const result = this.messageHandler.sendRequest('GetMaterialTypes');
    return of(result);
  }

  selectionExists(): Observable<boolean> {
    const result = this.messageHandler.sendRequest('SelectionExists');
    return of(result as boolean);
  }

  getTreeViewRootDirectory(): Observable<FittingTreeView[]> {
    const result = this.messageHandler.sendRequest('GetTreeViewRootDirectory');
    return of(convertFileForlderItemsToTreeViewItems(result as FileOrFolder[]));
  }

  updateTreeViewNodeOnExpansionChanged(treeViewItem: FittingTreeView): Observable<FittingTreeView> {
    const result = this.messageHandler.sendRequest('UpdateNodeOnExpansionChanged', [convertTreeViewItemToFileOrFolder(treeViewItem)]);
    return of(convertFileOrFolderItemToTreeView(result as FileOrFolder));
  }

  checkIfMissingFamilies(): DownloadFamiliesReturnCodes {
    const result = this.messageHandler.sendRequest(GlobalConstants.CheckMissingFamilies);
    return result as DownloadFamiliesReturnCodes;
  }

  downloadMissingFamilies(): boolean {
    const result = this.messageHandler.sendRequest(GlobalConstants.DownloadMissingFamilies);
    return result as boolean;
  }

  checkIfUnreferencedFamilies(system: string): DownloadFamiliesReturnCodes {
    const result = this.messageHandler.sendRequest(GlobalConstants.CheckUnreferencedFamilies, [system]);
    return result as DownloadFamiliesReturnCodes;
  }

  downloadUnreferencedFamilies(system: string): boolean {
    const result = this.messageHandler.sendRequest(GlobalConstants.DownloadUnreferencedFamilies, [system]);
    return result as boolean;
  }

  //#region Apply ID

  changeDialogDimensions(width: number, height: number) {
    this.messageHandler.sendRequest('ChangeDialogDimensions', [width, height]);
    return of('OK');
  }

  validateSelection(): Observable<any> {
    const result = this.messageHandler.sendRequest('ValidateSelection');
    return of(result as any);
  }

  applyButtonClick(id: string): Observable<any> {
    const result = this.messageHandler.sendRequest('OnApplyButtonClick', [id]);
    return of('OK');
  }

  // Import schedule
  changeDialogHeight(height: number) {
    this.messageHandler.sendRequest('ChangeHeight', [height]);
    return of('OK');
  }

  browseClick(): Observable<any> {
    const result = this.messageHandler.sendRequest('OnBrowseClick');
    return of(result as string);
  }

  importScheduleClick(scheduleName: string): Observable<any> {
    this.messageHandler.sendRequest('OnImportClick', [scheduleName]);
    return of('OK');
  }

  //Electrical settings
  getElectricalSystemsInformation(): Observable<ElectricalSettingsInformation> {
    const result = this.messageHandler.sendRequest('LoadSystem');
    return of(result.result as ElectricalSettingsInformation);
  }

  getElectricalShortcutsModifiersInformation(): Observable<ElectricalSettingsShortcuts> {
    const result = this.messageHandler.sendRequest('LoadSystemModifiersKeys');
    return of(result.result as ElectricalSettingsShortcuts);
  }

  onApplyClick(electricalSettings: ElectricalSettingsInformation): Observable<ElectricalSettingsStatusChanges[]> {
    const result = this.messageHandler.sendRequest('OnApplyShortcutsClick', [electricalSettings]);
    return of(result.result as ElectricalSettingsStatusChanges[]);
  }

  onApplyPreferencesClick(electricalSettings: ElectricalSettingsInformation): void {
    this.messageHandler.sendRequest('OnApplyPreferencesClick', [electricalSettings]);
  }

  checkInvalidShortcutsOnOpening(): Observable<ElectricalSettingsReturnCodes>{
    const result = this.messageHandler.sendRequest('CheckInvalidShortcuts');
    return of(result as ElectricalSettingsReturnCodes);
  }

  //Right click menu logic

  downloadFitting(itemId: string): boolean {
    const result = this.messageHandler.sendRequest('DownloadFitting', [itemId]);
    return result as boolean;
  }

  setRemoveDefaultFitting(itemName: string, menuItemFitting: MenuItemsFittingsConfig, isDefault: boolean): SetRemoveDefaultReturnCodes {
    const result = this.messageHandler.sendRequest('SetRemoveDefaultFitting', [itemName, menuItemFitting, isDefault]);
    return result as SetRemoveDefaultReturnCodes;
  }
}
