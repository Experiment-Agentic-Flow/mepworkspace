/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject } from '@angular/core';
import { DxListTypes } from 'devextreme-angular/ui/list';
import { SingleMultipleAllOrNone } from 'devextreme/common';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import {
  IProjectDataFacade,
  PROJECT_DATA_FACADE_TOKEN,
} from '../../../../../data-access/src/lib/domain/facades-models/project-data-facade-interface';

@Component({
  selector: 'sysque-add-project-parameter',
  templateUrl: './add-project-parameter.component.html',
  styleUrls: ['./add-project-parameter.component.scss'],
})
export class AddProjectParameterComponent {
  public categories: string[] = [];
  public disciplines: string[] = [];
  public parameterCategories: string[] = [];
  public parameterGroups: string[] = [];
  public groupings: string[] = [];
  public selectAllModeValue: DxListTypes.SelectAllMode = 'page';
  public selectionModeValue: SingleMultipleAllOrNone = 'all';
  public selectByClick = false;
  public alertType = AlertType.Warning;
  public warningMessage = '';

  private parameterVm: ProjectParameterVm = new ProjectParameterVm();

  constructor(@Inject(PROJECT_DATA_FACADE_TOKEN) private facade: IProjectDataFacade) {
    this.initMockData();
  }

  private initMockData(): void {
    this.categories = [
      'A Long Name Category 1',
      'A Long Name Category 2',
      'A Long Name Category 3',
      'A Long Name Category 4',
      'A Long Name Category 5',
      'A Long Name Category 6',
      'A Long Name Category 7',
      'A Long Name Category 8',
      'A Long Name Category 9',
      'A Long Name Category 10',
      'A Long Name Category 11',
      'A Long Name Category 12',
      'A Long Name Category 13',
      'A Long Name Category 14',
      'A Long Name Category 15',
      'A Long Name Category 16',
    ];
    this.disciplines = ['Discipline1', 'Discipline2', 'Discipline3'];
    this.parameterCategories = ['ParameterCategory1', 'ParameterCategory2', 'ParameterCategory3'];
    this.parameterGroups = ['ParameterGroup1', 'ParameterGroup2', 'ParameterGroup3'];
    this.groupings = ['Grouping1', 'Grouping2', 'Grouping3'];
  }

  public onInitialized(e: any): void {
    e.component.option('selectAllText', 'Categories');
  }

  public onParameterNameValueChange(name: string): void {
    this.parameterVm.parameterName = name;
  }
  public onDisciplineValueChanged(e: any): void {
    this.parameterVm.parameterDiscipline = e.value;
  }

  public onParameterCategoryValueChanged(e: any): void {
    this.parameterVm.parameterCategory = e.value;
  }

  public onParameterGroupValueChanged(e: any): void {
    this.parameterVm.parameterGroup = e.value;
  }

  public onGroupingValueChanged(e: any): void {
    this.parameterVm.grouping = e.value;
  }

  public onCategoriesListSelectionChanged(e: any): void {
    if (e.addedItems.length === 0 && e.removedItems.length === 0) {
      return;
    }

    this.updateAddedItems(e.addedItems);
    this.updateRemovedItems(e.removedItems);
  }

  public onParameterTypeValueChanged(e: any): void {
    this.parameterVm.parameterType = e.value;
  }

  /**
   * Handles the click event when the dismiss button is clicked.
   */
  public onDismissClick(): void {
    this.facade.changeDialogDimensions(615);
    this.warningMessage = '';
  }

  private updateAddedItems(addedItems: any[]): void {
    if (addedItems.length > 0) {
      this.parameterVm.categories.push(...addedItems);
      this.parameterVm.categories = [...new Set(this.parameterVm.categories)];
    }
  }

  private updateRemovedItems(removedItems: any[]): void {
    if (removedItems.length > 0) {
      this.parameterVm.categories = this.parameterVm.categories.filter((item) => !removedItems.includes(item));
    }
  }
}

// please move this to a separate file
// when we have a model for project parameter
export class ProjectParameterVm {
  parameterType: string = '';
  parameterName: string = '';
  parameterDiscipline: string = '';
  parameterCategory: string = '';
  parameterGroup: string = '';
  grouping: string = '';
  categories: string[] = [];
}
