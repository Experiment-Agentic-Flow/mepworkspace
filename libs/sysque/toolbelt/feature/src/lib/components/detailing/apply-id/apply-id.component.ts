/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ApplyIdInfo } from '../../../models/apply-id-model';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ApplyConduitIdReturnCodes, ApplyEquipmentDeviceIdReturnCodes } from '../../../models/apply-id-return-codes';
import { log } from 'logrocket';

@Component({
  selector: 'apply-id',
  templateUrl: './apply-id.component.html',
  styleUrls: ['./apply-id.component.scss'],
})

export class ApplyIdComponent implements OnInit {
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
  alertType: string;
  warningMessage: string;
  alertHeight = 264;
  nonAlertHeight = 208;
  alertWidth = 416;
  nonAlertWidth = 320;

  constructor(public messageHandler: DotNetRequestMessageService) {
  }

  ngOnInit(): void {
    this.verifySelection();
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();
  }

  onUserInputChanged() {
    this.validateApplyButton();
  }

  validateApplyButton() {
    this.isApplyButtonDisabled = !this.id || (this.id && this.id.length < 1) || (this.id && this.id === ' ');
    if (this.isApplyButtonDisabled) {
      this.showAlert('<b>Hint</b>&nbsp Please enter a valid ID', AlertType.Info);
    } else {
      this.hideAlert();
    }
  }

  showAlert(message: string, alertType: string) {
    this.messageHandler.sendRequest('ChangeDialogDimensions', [this.alertWidth, this.alertHeight]);
    this.width = this.alertWidth;
    this.height = this.alertHeight;
    this.warningMessage = message;
    this.alertType = alertType;
  }

  hideAlert() {
    this.messageHandler.sendRequest('ChangeDialogDimensions', [this.nonAlertWidth, this.nonAlertHeight]);
    this.warningMessage = '';
    this.width = this.nonAlertWidth;
    this.height = this.nonAlertHeight;
  }

  verifySelection() {
    const response = this.messageHandler.sendRequest('ValidateSelection');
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
  }

  applyId() {
    const response = this.messageHandler.sendRequest('OnApplyButtonClick', [this.id]);
    if (response == ApplyConduitIdReturnCodes.Success) {
      this.showAlert('<b>Success</b>&nbsp Conduit ID successfully applied.', AlertType.Success);
    } else if (response == ApplyEquipmentDeviceIdReturnCodes.Success) {
      this.showAlert('<b>Success</b>&nbsp Equipment/Device ID successfully applied.', AlertType.Success);
    }
  }
}
