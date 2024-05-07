import { Injectable } from '@angular/core';
import { GlobalConstants, dialogMap } from '../../../../feature/src/lib/constants/global-constants';
import { Observable, of } from 'rxjs';
import { Param, ParamSize } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

@Injectable({
  providedIn: 'root',
})
export class ProjectDataService {
  constructor(public messageHandler: DotNetRequestMessageService) {}

  readParametersFromDocument(selectedCategory: string): Observable<Param[]> {
    const result = this.messageHandler.sendRequest(GlobalConstants.ReadParametersFromDocument, [selectedCategory]);
    return of(result);
  }

  onModifyMenuItemClick(height: number, width: number) {
    this.messageHandler.sendRequest(GlobalConstants.OnModifyMenuItemClick, [height, width]);
  }

  changeDialogDimensions(height: number) {
    this.messageHandler.sendRequest(GlobalConstants.ChangeDialogDimensions, [height]);
    return of('OK');
  }

  importExcelClick(paramSizes: ParamSize[]): void {
    this.messageHandler.sendRequest('ImportExcelClick', [paramSizes]);
  }

  exportExcelClick(paramSizes: ParamSize[], fileName: string): void {
    this.messageHandler.sendRequest('ExportExcelClick', [paramSizes, fileName]);
  }

  onShowWindow() {
    this.messageHandler.sendRequest(GlobalConstants.ShowWindow);
    return of(true);
  }

  onCloseWindow() {
    this.messageHandler.sendRequest(GlobalConstants.OnCloseWindow);
  }
}
