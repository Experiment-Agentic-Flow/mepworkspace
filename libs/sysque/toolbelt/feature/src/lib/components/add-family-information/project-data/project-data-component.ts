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
  public dockedState = new SysqueElectricalState();
  public parameters1: Parameters = {
    parameters: [],
  };
  public params: Param[] = [];
  public paramsList: Param[] = [];
  public params$: Observable<Param[]>;
  public paramSubscription: Subscription;
  public currentCategory: string;
  public isInitialized = false;
  public isOpened = false;
  public item: Item;
  public paramName = '';

  constructor(@Inject(PROJECT_DATA_FACADE_TOKEN) private facade: IProjectDataFacade, private cd: ChangeDetectorRef) {}

  public ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
    this.initializeData();
  }

  public storageEventListener(event: StorageEvent) {
    if (event && event.key === GlobalConstants.FAMILY_INFORMATION_ITEM && event.newValue !== event.oldValue) {
      this.initializeData();
    }
  }

  public initializeData(): void {
    this.dockedState = this.facade.getStorage(GlobalConstants.DOCKED_SYSTEM_STATE) as SysqueElectricalState;
    this.item = this.facade.getFamilyInformationResponse();
    this.params = [];
    this.paramsList = [];

    this.fillParams();
    this.isInitialized = true;
    this.facade.showWindow();
  }

  public fillParams(): void {
    //this.parameters = this.item.parameters;
    if (Array.isArray(this.item.parameters)) {
      this.item.parameters.forEach((element: Param) => {
        if (element.name === this.paramName) {
          element.value = 'Multiple values';
          this.paramsList.push(element);
        } else {
          this.paramsList.push(element);
        }
      });
    }
    this.onPanelOpened(null);
  }

  public getSelected(item: Param): string {
    const result = this.params.findIndex((x) => x.name == item.name);
    if (result !== -1) return result.toString();
  }

  public onPanelOpened(e: any): void {
    this.item.itemType !== 'AddDefaultItem'
      ? (this.currentCategory = 'Cable Trays')
      : (this.currentCategory = 'Cable Tray Fittings');

    this.params$ = this.facade.readParametersFromDocument(this.currentCategory);

    this.params$.subscribe((data) => {
      this.params = data;
      this.isOpened = false;
    });
  }

  public checkCategory(): boolean {
    this.item.itemType !== 'AddDefaultItem'
      ? (this.currentCategory = 'Cable Trays')
      : (this.currentCategory = 'Cable Tray Fittings');
    return this.currentCategory === 'Conduits' || this.currentCategory === 'Cable Trays';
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
    this.paramsList.push({
      name: '',
      value: '',
      type: '',
      category: '',
      group: '',
      groupParameterUnder: '',
      isInstance: '',
      isShared: '',
      lstSizes: this.paramsList[0]?.lstSizes,
      isPushOption: this.checkCategory(),
    });
  }

  public isEnablePushValue(item: Param): boolean {
    if (item.category) {
      if (
        item.category.split(',').length == 3 &&
        ((item.category.includes('Conduits') &&
          item.category.includes('Conduit Fittings') &&
          item.category.includes('Conduit Runs')) ||
          (item.category.includes('Cable Trays') &&
            item.category.includes('Cable Tray Fittings') &&
            item.category.includes('Cable Tray Runs')))
      ) {
        return true;
      }
    }
  }

  public onProjectValueChanged(event: any, item: Param): void {
    if (this.isInitialized && event.event != undefined) {
      const index = this.paramsList.findIndex((x) => x.name === item.name);
      this.pushUpdatedValue(item, index, event);
      this.isOpened = false;
    }
  }

  private pushUpdatedValue(item: Param, ind: number, event: any): void {
    if (item.value !== '' && item.value !== undefined && item.name) {
      this.updateParamValue(ind, event, item);
    } else {
      const paramList = this.paramsList.filter((x) => x.name === event.value.name);
      this.paramsList.push(paramList[0]);
    }
  }

  private updateParamValue(index: number, event: any, item: Param): void {
    if (index >= 0) {
      this.paramsList.splice(index, 1, {
        name: event.value.name,
        value: '',
        type: event.value.type,
        category: event.value.category,
        group: event.value.group,
        groupParameterUnder: event.value.groupParameterUnder,
        isInstance: event.value.isInstance,
        isShared: event.value.isShared,
        lstSizes: event.value.lstSizes,
        isPushOption: this.checkCategory(),
      });
    } else {
      if (item.value === '-') {
        this.paramsList[index].value = '';
      }
    }
  }

  public isCheckedPushValue(param: Param): boolean {
    if (this.isInitialized) {
      const result = this.item.oldMaterial.split(',').filter((x) => x == param.name);
      if (this.item.oldMaterial != '' && result.length > 0) {
        return true;
      }
    }
  }

  public onPushValueChanged(event: any, item: Param): void {
    const ind = this.paramsList.findIndex((x) => x.name === item.name);
    if (event.detail) {
      this.paramsList[ind].value = '';
    }
  }

  public deleteProjectData(projectDataItem: Param): void {
    this.paramsList = this.paramsList.filter((x) => x !== projectDataItem);
  }

  public modifyProjectData(projectDataItem: Param): void {
    // Create a new popup dialog configuration
    if (projectDataItem.name === "") {
      this.facade.changeDialogDimensions(590);
      this.warningMessage = 'Please enter the values for the selected parameter';
      this.shouldShowAlert = true;
    } else {
      let sysquePopupConfig = new SysquePopupConfig();
      this.paramName = projectDataItem.name;
      createDialog(sysquePopupConfig, GlobalConstants.ASSIGN_PROJECT_DIALOG);
      this.facade.updateLocalStorage(GlobalConstants.EDIT_FAMILY_INFORMATION_ITEM, projectDataItem);
      this.facade.onModifyMenuItemClick(sysquePopupConfig.width, sysquePopupConfig.height);
    }
  }
}
