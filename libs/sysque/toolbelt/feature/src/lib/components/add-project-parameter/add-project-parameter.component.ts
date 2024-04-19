import { Component } from '@angular/core';
import { DxListTypes } from 'devextreme-angular/ui/list';
import { SingleMultipleAllOrNone } from 'devextreme/common';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';

@Component({
  selector: 'sysque-add-project-parameter',
  templateUrl: './add-project-parameter.component.html',
  styleUrls: ['./add-project-parameter.component.scss'],
})
export class AddProjectParameterComponent {
  path: string[] = ['Add Family', 'Project Data', 'Add Project Parameter'];
  categories: string[] = [];
  disciplines: string[] = [];
  parameterCategories: string[] = [];
  parameterGroups: string[] = [];
  groupings: string[] = [];
  private parameterVm: ProjectParameterVm = new ProjectParameterVm();

  selectAllModeValue: DxListTypes.SelectAllMode = 'page';
  selectionModeValue: SingleMultipleAllOrNone = 'all';
  selectByClick = false;

  alertType = AlertType.Warning;
  warningMessage = `test message for add project Parameter dialog`;

  constructor() {
    this.initMockData();
  }

  private initMockData() {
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

  onInitialized(e: any) {
    e.component.option('selectAllText', 'Categories');
  }

  onParameterNameValueChange(name: string) {
    this.parameterVm.parameterName = name;
  }
  onDisciplineValueChanged(e: any) {
    this.parameterVm.parameterDiscipline = e.value;
  }

  onParameterCategoryValueChanged(e: any) {
    this.parameterVm.parameterCategory = e.value;
  }

  onParameterGroupValueChanged(e: any) {
    this.parameterVm.parameterGroup = e.value;
  }

  onGroupingValueChanged(e: any) {
    this.parameterVm.grouping = e.value;
  }

  onCategoriesListSelectionChanged(e: any): void {
    if (e.addedItems.length === 0 && e.removedItems.length === 0) {
      return;
    }

    this.updateAddedItems(e.addedItems);
    this.updateRemovedItems(e.removedItems);
  }

  onParameterTypeValueChanged(e: any) {
    this.parameterVm.parameterType = e.value;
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
