/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { MenuItem, ToolGroup, ToolItem } from '../models/tool-item-group';
import { RotateElementDirection } from '../models/rotate-element-direction';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { createDialog } from '../popup-dialog-factory/popup-dialog.facade';
import { Observable, Subscription } from 'rxjs';
import {
  IToolbeltFacade,
  TOOLBELT_FACADE_TOKEN,
} from '../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { SysqueElectricalState } from '../models/sysque-electrical-state';
import { GlobalConstants } from '../constants/global-constants';
import { BooleanObject } from '../models/boolean-object';
import { ShiftSegmentReturnCodes } from '../../../../../shared/ui/src/lib/enums/shift-segment-return-codes';
import { RotateElementReturnCodes } from '../../../../../shared/ui/src/lib/enums/rotate-element-return-codes';
import { ShiftElementDirections } from '../../../../../shared/ui/src/lib/enums/shift-segment-directions';

@Component({
  selector: 'sysque-electrical-toolbelt',
  templateUrl: './electrical-toolbelt.component.html',
  styleUrls: ['./electrical-toolbelt.component.scss'],
})
export class ElectricalToolbeltComponent implements OnInit {
  @Input() toolItems: ToolGroup[];
  @Output() processingEnabled = true;
  @Output() emitShiftElementReturnCode = new EventEmitter<any>();
  @Output() emitRotateElementReturnCode = new EventEmitter<any>();
  @Output() emitProcessEnable = new EventEmitter<any>();
  rotationValue: number;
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
  public showNonStandard = false;
  public processFittings = false;
  public selectedItem: ToolItem;
  constructor(@Inject(TOOLBELT_FACADE_TOKEN) private facade: IToolbeltFacade) {
    this.emitRotationValue = this.emitRotationValue.bind(this);
  }

  ngOnInit(): void {
    this.initializeProcessOnlyStatus();
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
  }

  public handleStorageEvent(event: StorageEvent): void {
    const result = JSON.parse(event.newValue);
    if (event.key === GlobalConstants.SHOW_NON_STANDARD_RESPONSE) {
      this.showNonStandard = result;
    } else if (event.key === GlobalConstants.ROTATE_ELEMENT_RESPONSE) {
      if (result !== RotateElementReturnCodes.Success) {
        this.emitRotateElementReturnCode.emit(result);
      }
    } else if (event.key === GlobalConstants.SHIFT_SEGMENT_RESPONSE) {
      if (result !== ShiftSegmentReturnCodes.Success) {
        this.emitShiftElementReturnCode.emit(result);
      }
    }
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

  /**
   * Handle the action of the toggle changes
   * @param event The event emitted when the toggle value change
   */
  public onProcessToggleChange(event: any) {
    if (event[0] === GlobalConstants.ProcessFittingsOnlyKey) {
      this.dockedState = this.facade.getLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE);
      this.processFittings = event[1];
      this.selectedCategory = this.dockedState.selectedCategory;
      this.facade.updateOnlyFitting(this.selectedCategory, event[1] as boolean);
    } else if (event[0] === GlobalConstants.ShowNonStandard && event[1] !== undefined) {
      this.facade.showNonStandard(event[1]);
    } else if (event[0] === GlobalConstants.ProcessEnabled) {
      this.facade.processEnable(event[1]);
      this.processingEnabled = event[1];
      this.emitProcessEnable.emit(event[1]);
    }
  }

  /**
   * Handle the rotation action
   * @param value The value of the rotation angle
   * @param direction The direction of the rotation
   */
  public emitRotationValue(value: number, direction: RotateElementDirection): void {
    this.facade.rotateElement(value, direction);
  }

  /**
   * Handle the shift action
   * @param shiftDirection The shift direction
   */
  public emitShiftValue(shiftDirection: ShiftElementDirections): void {
    this.facade.shiftElement(shiftDirection);
  }

  private toggleNestedMenu(item: ToolItem): void {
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
      this.toolItems.forEach((tool) => {
        if (tool.items) {
          tool.items.forEach((item) => (item.isSelected = false));
        }
      });
    }
  }

  public showSysquePopup(item: ToolItem): void {
    const dialogConstants = [
      GlobalConstants.FIELDFAB_MARKS_DIALOG,
      GlobalConstants.CONDUITRUN_EDIT_DIALOG,
      GlobalConstants.ALIGN_COUPLINGS_DIALOG,
      GlobalConstants.OBJECT_UNITE_DIALOG,
      GlobalConstants.SPECIFICATION_SETTINGS_DIALOG,
      GlobalConstants.CONFIGURATION_EXPORT_DIALOG,
    ];
    if (this.isItemDisabled(item)) {
      return;
    }
    if (item.items !== undefined) {
      this.toggleNestedMenu(item);
    }
    if (item.itemName === GlobalConstants.AddDataParameters) {
      const selectionExists = this.facade.sendRequest(GlobalConstants.SelectionExists);
      item.items.forEach((x: { disabled?: boolean }) => (x.disabled = !selectionExists));
    }
    if (dialogConstants.includes(item.itemName)) {
      let dockedState = this.facade.getLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE);
      this.facade.sendPopupRoutingWpfDialogs(item.itemName, dockedState.selectedSystem);
      return;
    }

    this.itemName = item.itemName;
    let sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, item.itemName);
    if (item.items == undefined || item.items.length == 0) {
      this.facade.sendPopupRoutingAction(item.itemName, sysquePopupConfig.width, sysquePopupConfig.height);
      this.resetSelection();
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
