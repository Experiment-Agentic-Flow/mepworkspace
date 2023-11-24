/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ApplyIdInfo } from '../../../models/apply-id-model';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ApplyConduitIdReturnCodes, ApplyEquipmentDeviceIdReturnCodes } from '../../../models/apply-id-return-codes';
import { Store } from '@ngrx/store';
import { ApplyIdClick, ChangeDialogDimensions, ValidateSelection } from '../../../+state/apply-id-actions';
import { Observable, Subscription } from 'rxjs';
import { selectValidSelection } from '../../../+state/apply-id-selector';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { ApplyConduitIdReceiveController } from '../../../receive-controllers/apply-conduit-id-receive-controller';
@Component({
  selector: 'apply-id',
  templateUrl: './apply-id.component.html',
  styleUrls: ['./apply-id.component.scss'],
})

export class ApplyIdComponent implements OnInit, OnDestroy {
  @Input() title: string;
  @Input() data: ApplyIdInfo
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() close = new EventEmitter();
  id: string = '';
  isApplyButtonDisabled: boolean = true;
  invalidSelection: boolean = false;
  validSelection$: Observable<any>;
  validSelectionSubscription: Subscription;
  applyIdClickResponse$: Observable<any>;
  applyIdClickResponseSubscription: Subscription;
  alertType: string;
  warningMessage: string;
  alertHeight = 264;
  nonAlertHeight = 208;
  alertWidth = 416;
  nonAlertWidth = 320;

  constructor(public store: Store, private readonly receiveMessageHandler: ReceiveMessageHandler) {

    this.receiveMessageHandler.registerController(new ApplyConduitIdReceiveController());
    this.verifySelection();
  }

  ngOnInit(): void {
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();
  }

  onUserInputChanged() {
    this.validateApplyButton();
  }

  // @HostListener('window:storage', ['$event'])
  private handleStorageEvent(event: StorageEvent): void {
    console.log('event', event);
    if (event.key === 'applyIdResponse') {
      if(event.newValue === ''){
        return;
      }
      const response = JSON.parse(event.newValue);
      if (response == ApplyConduitIdReturnCodes.Success) {
        this.showAlert('<b>Success</b>&nbsp Conduit ID successfully applied.', AlertType.Success);
      }
    } else if (event.key === 'applyEquipmentIdResponse') {
      if(event.newValue === ''){
        return;
      }
      const response = JSON.parse(event.newValue);
      if (response == ApplyEquipmentDeviceIdReturnCodes.Success) {
        this.showAlert('<b>Success</b>&nbsp Equipment/Device ID successfully applied.', AlertType.Success);
      }
    }
  }

  validateApplyButton() {
    this.isApplyButtonDisabled = !this.id || (this.id && this.id.length < 1) || (this.id && this.id.trim() === '');
    if (this.isApplyButtonDisabled) {
      this.showAlert('<b>Hint</b>&nbsp Please enter a valid ID', AlertType.Info);
    } else {
      this.hideAlert();
    }
  }

  showAlert(message: string, alertType: string) {
    this.store.dispatch(ChangeDialogDimensions({ width: this.alertWidth, height: this.alertHeight }));
    this.width = this.alertWidth;
    this.height = this.alertHeight;
    this.warningMessage = message;
    this.alertType = alertType;
  }

  hideAlert() {
    this.store.dispatch(ChangeDialogDimensions({ width: this.nonAlertWidth, height: this.nonAlertHeight }));
    this.warningMessage = '';
    this.width = this.nonAlertWidth;
    this.height = this.nonAlertHeight;
  }

  verifySelection() {
    this.store.dispatch(ValidateSelection());
    this.validSelection$ = this.store.select(selectValidSelection);
    this.validSelectionSubscription = this.validSelection$.subscribe((response) => {
      if (response == ApplyConduitIdReturnCodes.ValidSelection || response == ApplyEquipmentDeviceIdReturnCodes.ValidSelection) {
        this.hideAlert();
        this.invalidSelection = false;
      } else if (response == ApplyConduitIdReturnCodes.NoSelection || response == ApplyEquipmentDeviceIdReturnCodes.NoSelection) {
        this.showAlert('<b>Alert</b>&nbsp Selection invalid, please select something.', AlertType.Warning);
        this.invalidSelection = true;
      } else if (response == ApplyConduitIdReturnCodes.NoConduitSelection) {
        this.showAlert('<b>Alert</b>&nbsp Selection invalid, please select conduit selection.', AlertType.Warning);
        this.invalidSelection = true;
      } else if (response == ApplyEquipmentDeviceIdReturnCodes.NoEquipmentDeviceSelection) {
        this.showAlert('<b>Alert</b>&nbsp Selection invalid, please select equipment or device selection.', AlertType.Warning);
        this.invalidSelection = true;
      }
    });
  }

  applyId() {
    localStorage.setItem('applyIdResponse', '');
    localStorage.setItem('applyEquipmentIdResponse', '');
    this.store.dispatch(ApplyIdClick({ id: this.id }));
  }

  ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
    if (this.validSelectionSubscription) {
      this.validSelectionSubscription.unsubscribe();
    }
    if (this.applyIdClickResponseSubscription) {
      this.applyIdClickResponseSubscription.unsubscribe();
    }
  }
}
