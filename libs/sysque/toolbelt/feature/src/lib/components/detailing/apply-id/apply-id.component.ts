/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, OnDestroy, OnInit, Output } from '@angular/core';
import { ApplyIdInfo } from '../../../models/apply-id-model';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ApplyConduitIdReturnCodes, ApplyEquipmentDeviceIdReturnCodes } from '../../../models/apply-id-return-codes';
import { Observable, Subscription } from 'rxjs';
import {
  APPLY_ID_FACADE_TOKEN,
  IApplyIdFacade,
} from '../../../../../../data-access/src/lib/domain/facades-models/apply-id-facade';
import { ActivatedRoute } from '@angular/router';
import { GlobalConstants } from '../../../constants/global-constants';

@Component({
  selector: 'sysque-apply-id',
  templateUrl: './apply-id.component.html',
  styleUrls: ['./apply-id.component.scss'],
})
export class ApplyIdComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  public data: ApplyIdInfo = {
    textId : '',
    buttonName : ''
  }
  public componentTitle = '';
  id: string = '';
  isApplyButtonDisabled: boolean = true;
  invalidSelection: boolean = false;
  validSelection$: Observable<any>;
  validSelectionSubscription: Subscription;
  alertType: string;
  warningMessage: string;
  alertHeight = 334;
  nonAlertHeight = 242;
  alertWidth = 416;
  nonAlertWidth = 350;

  constructor(@Inject(APPLY_ID_FACADE_TOKEN) private applyIdFacade: IApplyIdFacade, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.data.buttonName = GlobalConstants.ApplyButton;
    this.route.data.subscribe(data => {
      if(data.isConduitIdDialog === true){
        this.data.textId = GlobalConstants.ConduitId;
        this.componentTitle = GlobalConstants.APPLY_CONDUIT_ID_DIALOG;
      }
      else if(data.isConduitIdDialog === false){
        this.data.textId = GlobalConstants.EquipmentDeviceId;
        this.componentTitle = GlobalConstants.APPLY_EQUIPMENT_DEVICE_ID_DIALOG;
      }
    });
    
    this.verifySelection();
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  closeWindow() {
    this.close.emit();
  }

  onUserInputChanged() {
    this.validateApplyButton();
  }

  public handleStorageEvent(event: StorageEvent): void {
    if (event.key === 'applyIdResponse') {
      if (event.newValue === '') {
        return;
      }
      const response = JSON.parse(event.newValue);
      if (response == ApplyConduitIdReturnCodes.Success) {
        this.showAlert('Conduit ID successfully applied.', AlertType.Success);
      } else if (response == ApplyEquipmentDeviceIdReturnCodes.Success) {
        this.showAlert('Equipment/Device ID successfully applied.', AlertType.Success);
      }
    }
  }

  validateApplyButton() {
    this.isApplyButtonDisabled = !this.id || (this.id && this.id.length < 1) || (this.id && this.id.trim() === '');
    if (this.isApplyButtonDisabled) {
      this.showAlert('Please enter a valid ID', AlertType.Info);
    } else {
      this.hideAlert();
    }
  }

  showAlert(message: string, alertType: string) {
    this.applyIdFacade.windowResize(this.alertHeight, this.alertWidth);
    this.warningMessage = message;
    this.alertType = alertType;
  }

  hideAlert() {
    this.applyIdFacade.windowResize(this.nonAlertHeight, this.nonAlertWidth);
    this.warningMessage = '';
  }

  verifySelection() {
    this.validSelection$ = this.applyIdFacade.validateApplySelection();
    this.validSelectionSubscription = this.validSelection$.subscribe((response) => {
      if (
        response == ApplyConduitIdReturnCodes.ValidSelection ||
        response == ApplyEquipmentDeviceIdReturnCodes.ValidSelection
      ) {
        this.hideAlert();
        this.invalidSelection = false;
      } else if (
        response == ApplyConduitIdReturnCodes.NoSelection ||
        response == ApplyEquipmentDeviceIdReturnCodes.NoSelection
      ) {
        this.showAlert('Selection invalid, please select something.', AlertType.Warning);
        this.invalidSelection = true;
      } else if (response == ApplyConduitIdReturnCodes.NoConduitSelection) {
        this.showAlert('Selection invalid, please select conduit selection.', AlertType.Warning);
        this.invalidSelection = true;
      } else if (response == ApplyEquipmentDeviceIdReturnCodes.NoEquipmentDeviceSelection) {
        this.showAlert('Selection invalid, please select equipment or device selection.', AlertType.Warning);
        this.invalidSelection = true;
      }
    });
  }

  applyId() {
    this.applyIdFacade.applyIdClick(this.id);
  }

  ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
    if (this.validSelectionSubscription) {
      this.validSelectionSubscription.unsubscribe();
    }
  }
}
