/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, ViewContainerRef, Inject, Input, OnInit, ViewChild, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { MenuItem, ToolGroup, ToolItem } from '../models/tool-item-group';
import { RotationDirection } from '../models/rotation-direction';
import { ShiftAction } from '../models/shift-action';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { createDialog } from '../popup-dialog-factory/popup-dialog.facade';
import { Observable, Subscription } from 'rxjs';
import {
  IToolbeltFacade,
  TOOLBELT_FACADE_TOKEN
} from '../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { SysqueElectricalState } from '../models/sysque-electrical-state';
import { GlobalConstants } from '../constants/global-constants';
import { BooleanObject } from '../models/boolean-object';
import { ImportScheduleComponent } from '../components/tools/import-schedule/import-schedule.component';
import { NgComponentOutlet } from '@angular/common';

@Component({
  selector: 'sysque-electrical-toolbelt',
  templateUrl: './electrical-toolbelt.component.html',
  styleUrls: ['./electrical-toolbelt.component.scss'],
})
export class ElectricalToolbeltComponent implements OnInit, AfterViewInit {
  @Input() toolItems: ToolGroup[];
  @ViewChild(NgComponentOutlet, { read: ViewContainerRef }) ngComponentOutlet: ViewContainerRef;
  rotationValue: number;
  rotationDirection: RotationDirection;
  shiftAction: ShiftAction;
  infoDialogVisible = false;
  itemName: string;
  selectionExists$: Observable<boolean>;
  selectionExists: boolean;
  selectionExistsSubscription: Subscription;
  processStatus: boolean;
  processOnlyStatus: Subscription;
  processStatus$: Observable<BooleanObject>;
  dockedState = new SysqueElectricalState();
  selectedCategory: string = '';
  dynamicComponent: any;
  public selectedItem: ToolItem;
  constructor(@Inject(TOOLBELT_FACADE_TOKEN) private facade: IToolbeltFacade, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.initializeProcessOnlyStatus();
  }

  ngAfterViewInit(){
    // Create the coomponent dynamically, this will be tested on the installer MEPSYS-5810
    this.dynamicComponent = ImportScheduleComponent;
    const componentInstance = this.ngComponentOutlet.createComponent(this.dynamicComponent).instance as ImportScheduleComponent;
    componentInstance.data = {
      scheduleName : GlobalConstants.ScheduleButton,
      buttonName : GlobalConstants.ImportButton
    };
    this.cdr.detectChanges();
  }

  private initializeProcessOnlyStatus() {
    this.facade.getProcessStatus();
    this.processStatus$ = this.facade.selectProcessFitting();
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE) ?? new SysqueElectricalState();
    this.processStatus$.subscribe((response) => {
      this.processStatus = response.value;
      this.dockedState.onlyFittingProcess = response.value;
      this.facade.updateLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE, this.dockedState);
    });
  }

  onProcessToggleChange(event: any) {
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE);
    if (this.dockedState.selectedCategory == '') {
      this.selectedCategory = GlobalConstants.Conduit;
    } else {
      this.selectedCategory = this.dockedState.selectedCategory;
    }
    this.facade.updateOnlyFitting(this.selectedCategory, event[1] as boolean);

    this.facade.selectOnlyUpdatedFitting().subscribe((response) => {
      this.dockedState.onlyFittingProcess = response.value;
      this.facade.updateLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE, this.dockedState);
    });
  }

  emitRotationValue(value: number, direction: RotationDirection): void {
    this.rotationValue = value;
    this.rotationDirection = direction;
  }

  emitShiftValue(shiftAction: ShiftAction) {
    this.shiftAction = shiftAction;
  }

  public toggleNestedMenu(item: ToolItem): void {
    this.resetSelection();
    if (this.selectedItem === item) {
      this.selectedItem = null;
    } else {
      this.selectedItem = item;
      item.isSelected = true;
    }
  }

  public resetSelection(): void {
    if (this.toolItems) {
      this.toolItems.forEach(tool => {
        if (tool.items) {
          tool.items.forEach(item => item.isSelected = false);
        }
      });
    }
  }

  public showSysquePopup(item: ToolItem): void {
    if (this.isItemDisabled(item)) {
      return;
    }
    if (item.items !== undefined) {
      this.toggleNestedMenu(item);
    }
    if (item.itemName === GlobalConstants.AddDataParameters) {
      const selectionExist = this.facade.sendRequest(GlobalConstants.SelectionExists);
      item.items.forEach((x: { disabled?: boolean }) => (x.disabled = !selectionExist));
    }
    this.itemName = item.itemName;
    let sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, item.itemName);
    if (item.items == undefined || item.items.length == 0) {
      this.facade.sendPopupRoutingAction(item.itemName, sysquePopupConfig.width, sysquePopupConfig.height);
      this.resetSelection()
    }
  }

  isItemDisabled(item: MenuItem) {
    let selectionExists = this.facade.sendRequest(GlobalConstants.SelectionExists);
    let dockedState = this.facade.getLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE);

    if (['Convert System', 'Place Coupling', 'Apply Equipment Details'].includes(item.itemName)) {
      let shouldBeDisabled = true;

      if (selectionExists && (item.itemName !== 'Apply Equipment Details' ? dockedState.selectedSystem : true)) {
        shouldBeDisabled = false;
      }

      item.disabled = shouldBeDisabled;
      return shouldBeDisabled;
    }

    return false;
  }
}
