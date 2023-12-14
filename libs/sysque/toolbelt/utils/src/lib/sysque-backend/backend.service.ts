import { Injectable } from '@angular/core';
import { dialogMap } from '../../../../feature/src/lib/constants/global-constants';
import { Observable, of } from 'rxjs';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { FileOrFolder } from '../../../../feature/src/lib/models/fileOrFolder';
import { convertFileForlderItemsToTreeViewItems, convertFileOrFolderItemToTreeView, convertTreeViewItemToFileOrFolder } from '../file-folder.utils';
import { FittingTreeView } from 'libs/sysque/toolbelt/feature/src/lib/models/fitting-tree-view-vm';

@Injectable({
  providedIn: 'root',
})
export class BackendService {
  popupRoutingValue = '';

  constructor(private messageHandler: DotNetRequestMessageService) {}
  
  sendPopupRouting(route: string, width: number, height: number) {
    const values = Array.from(dialogMap.values());
    const keys = Array.from(dialogMap.keys());
    if (values.filter((v) => v === route).length > 0) {
      const routingKey = keys.find((key) => dialogMap.get(key) === route);
      this.popupRoutingValue = `dialog/${routingKey}`;
      this.messageHandler.sendRequest('OnToolBeltItemClick', [this.popupRoutingValue, width, height]);
      console.log(this.popupRoutingValue);
    }
    return of('OK');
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

  OnPlaceCouplingClick(systemName: string): Observable<any> {
    this.messageHandler.sendRequest('ApplyBtnClick', [systemName]);
    return of('OK');
  }
}
