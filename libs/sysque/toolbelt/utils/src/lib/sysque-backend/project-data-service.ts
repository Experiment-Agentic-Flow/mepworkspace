/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
import { Observable, from, of } from 'rxjs';
import { Param, ParamSize } from 'libs/sysque/toolbelt/feature/src/lib/components/add-family-information/add-family-information-types';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

@Injectable({
  providedIn: 'root',
})

/**
 * Represents a service for handling project data events.
 */
export class ProjectDataService {
  constructor(public messageHandler: DotNetRequestMessageService) {}

  /**
   * Reads parameters from the Revit document for a selected category.
   * @param selectedCategory - The category for which parameters need to be read.
   * @returns An Observable that emits an array of Param objects.
   */
  public readParametersFromDocument(selectedCategory: string): Observable<Param[]> {
    return from<Promise<Param[]>>(this.messageHandler.sendRequestAsync(GlobalConstants.ReadParametersFromDocument, [selectedCategory]));
  }

  /**
   * Handles the click event when modifying a menu item and opens the assign parameter popup.
   *
   * @param height - The height of the menu item.
   * @param width - The width of the menu item.
   */
  public onModifyMenuItemClick(dialogRoute: string, height: number, width: number): void {
    this.messageHandler.sendRequestAsync(GlobalConstants.OnModifyMenuItemClick, [dialogRoute, height, width]);
  }

  /**
   * Changes the dimensions of the dialog.
   *
   * @param height - The new height of the dialog.
   * @returns An observable that emits 'OK' when the dimensions are successfully changed.
   */
  public changeDialogDimensions(height: number): void {
    this.messageHandler.sendRequestAsync(GlobalConstants.ChangeDialogDimensions, [height]);
  }

  /**
   * Handles the click event for importing the parameters sizes from Excel.
   * @param parametersSizes - An array of ParamSize objects.
   */
  public importExcelClick(parametersSizes: ParamSize[]): void {
    this.messageHandler.sendRequestAsync(GlobalConstants.ImportExcelClick, [parametersSizes]);
  }

  /**
   * Exports the parameters sizes to an Excel file.
   *
   * @param parametersSizes - An array of ParamSize objects.
   * @param fileName - The name of the Excel file.
   */
  public exportExcelClick(parametersSizes: ParamSize[], fileName: string): void {
    this.messageHandler.sendRequestAsync(GlobalConstants.ExportExcelClick, [parametersSizes, fileName]);
  }

  /**
   * Handles the logic when the window is closed.
   */
  public onCloseWindow(): void {
    this.messageHandler.sendRequestAsync(GlobalConstants.OnCloseWindow);
  }
}
