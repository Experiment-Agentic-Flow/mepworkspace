/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ChangeDetectorRef, Component, Inject, Input, OnInit } from '@angular/core';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ITextButton } from 'libs/sysque/shared/ui/src/lib/components/sysque-text-button/sysque-text-button-types';
import { Item, Param, Parameters } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';
import { Observable, Subscription } from 'rxjs';
import {
  IProjectDataFacade,
  PROJECT_DATA_FACADE_TOKEN,
} from '../../../../../../data-access/src/lib/domain/facades-models/project-data-facade-interface';
import { GlobalConstants } from '../../../constants/global-constants';
import { SysquePopupConfig } from '../../../models/sysque-popup-config';
import { createDialog } from '../../../popup-dialog-factory/popup-dialog.facade';

@Component({
  selector: 'sysque-project-data',
  templateUrl: './project-data-component.html',
  styleUrls: ['./project-data-component.scss'],
})
export class ProjectDataComponent implements OnInit {
  @Input() componentTitle: string;
  public showCloseButton = true;
  public warningMessage = '';
  public shouldShowAlert = false;
  public alertType = AlertType.Warning;
  public revitDocParameterList: Param[] = [];
  public projectParameterList: Param[] = [];
  public params$: Observable<Param[]>;
  public currentCategory: string;
  public isOpened = false;
  public isPushCheckBoxVisible = false;
  public item: Item;
  public selectedParameter: string;

  constructor(@Inject(PROJECT_DATA_FACADE_TOKEN) private facade: IProjectDataFacade) {}

  public ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
    this.item = this.facade.getFamilyInformationResponse();
    this.isPushCheckBoxVisible = this.item.itemType === GlobalConstants.ELECTRICAL_TYPE_ITEMS;
    this.revitDocParameterList = [];
    this.projectParameterList = [];
    this.fillParams();
  }

  public storageEventListener(event: StorageEvent) {
    if (event && event.key === GlobalConstants.FAMILY_INFORMATION_ITEM && event.newValue !== event.oldValue) {
      this.ngOnInit();
    }
  }

  public fillParams(): void {
    if (Array.isArray(this.item.parameters)) {
      this.item.parameters.forEach((element: Param) => {
        if (element.name === this.selectedParameter) {
          element.value = 'Multiple values';
          this.projectParameterList.push(element);
        } else {
          this.projectParameterList.push(element);
        }
      });
    }
    this.onParameterDropDownOpened();
  }

  public getSelectedParameter(projectParameter: Param): string {
    const result = this.revitDocParameterList.findIndex((x) => x.name == projectParameter.name);
    if (result !== -1) return result.toString();
  }

  public onParameterDropDownOpened(): void {
    if (this.item.itemType === GlobalConstants.ELECTRICAL_TYPE_ITEMS) {
      this.getCategoryForElectricalTypeItems();
    } else {
      this.getCategoryForAddDefaultItems();
    }
    this.params$ = this.facade.readParametersFromDocument(this.currentCategory);

    this.params$.subscribe((data) => {
      this.revitDocParameterList = data;
      this.isOpened = false;
    });
  }

  private getCategoryForElectricalTypeItems() {
    switch (this.item.shape) {
      case 'Ladder Cable Tray':
      case 'Wire Mesh Cable Tray':
        this.currentCategory = 'Cable Trays';
        break;
      case 'Conduits':
      case 'FieldFabConduit':
        this.currentCategory = 'Conduits';
        break;
    }
  }

  private getCategoryForAddDefaultItems() {
    switch (this.item.shape) {
      case 'Ladder Cable Tray':
      case 'Wire Mesh Cable Tray':
        this.currentCategory = 'Cable Tray Fittings';
        break;
      case 'Conduits':
      case 'FieldFabConduit':
        this.currentCategory = 'Conduit Fittings';
        break;
    }
  }

  public get addRowButtonValues(): ITextButton<void> {
    return {
      name: 'Add Row',
      width: '100%',
      isBordered: true,
      imageSrc: 'assets/img/slide_add.png',
      click: () => {
        this.onAddRowClick();
      },
    };
  }

  public onAddRowClick(): void {
    this.projectParameterList.push({
      name: '',
      value: '',
      type: '',
      category: '',
      group: '',
      groupParameterUnder: '',
      isInstance: '',
      isShared: '',
      lstSizes: this.projectParameterList[0]?.lstSizes,
      isPushOption: this.item.itemType === GlobalConstants.ELECTRICAL_TYPE_ITEMS,
    });
  }

  public isPushValueEnabled(projectParameter: Param): boolean {
    if (projectParameter.category) {
      if (
        projectParameter.category.split(',').length === 3 &&
        ((projectParameter.category.includes('Conduits') &&
          projectParameter.category.includes('Conduit Fittings') &&
          projectParameter.category.includes('Conduit Runs')) ||
          (projectParameter.category.includes('Cable Trays') &&
            projectParameter.category.includes('Cable Tray Fittings') &&
            projectParameter.category.includes('Cable Tray Runs')))
      ) {
        return true;
      } else {
        return false;
      }
    }
  }

  public onProjectParameterValueChanged(event: any, projectParameter: Param, rowIndex: number): void {
    if (event.event != undefined) {
      this.pushUpdatedProjectParameterValue(projectParameter, rowIndex, event);
      this.isOpened = false;
    }
  }

  private pushUpdatedProjectParameterValue(projectParameter: Param, index: number, event: any): void {
    if (index >= 0) {
      this.projectParameterList.splice(index, 1, {
        name: event.value.name,
        value: '',
        type: event.value.type,
        category: event.value.category,
        group: event.value.group,
        groupParameterUnder: event.value.groupParameterUnder,
        isInstance: event.value.isInstance,
        isShared: event.value.isShared,
        lstSizes: event.value.lstSizes,
        isPushOption: this.item.itemType === GlobalConstants.ELECTRICAL_TYPE_ITEMS,
      });
      if (projectParameter.name == '')
        this.projectParameterList[index].value = this.isPushValueChecked(this.projectParameterList[index]) ? '-' : '';
    }
  }

  public isPushValueChecked(projectParameter: Param): boolean {
    const result = this.item.pushParameters?.split(',').filter((x) => x == projectParameter.name);
    if (this.item.pushParameters != '' && result!= undefined && result.length > 0) {
      return true;
    }
    else {
      return false;
    }
  }

  public onPushValueChanged(event: any, projectParameter: Param): void {
    const itemIndex = this.projectParameterList.findIndex((x) => x.name === projectParameter.name);
    if (event.detail) {
      this.projectParameterList[itemIndex].value = '';
    }
  }

  public deleteProjectParameter(projectParameter: Param): void {
    this.projectParameterList = this.projectParameterList.filter((x) => x !== projectParameter);
  }

  public modifyProjectData(projectDataItem: Param): void {
    // Create a new popup dialog configuration
    if (projectDataItem.name === '') {
      this.facade.changeDialogDimensions(590);
      this.warningMessage = 'Please enter the values for the selected parameter';
      this.shouldShowAlert = true;
    } else {
      let sysquePopupConfig = new SysquePopupConfig();
      this.selectedParameter = projectDataItem.name;
      createDialog(sysquePopupConfig, GlobalConstants.ASSIGN_PROJECT_DIALOG);
      this.facade.updateLocalStorage(GlobalConstants.EDIT_FAMILY_INFORMATION_ITEM, projectDataItem);
      this.facade.onModifyMenuItemClick(sysquePopupConfig.width, sysquePopupConfig.height);
    }
  }
}
