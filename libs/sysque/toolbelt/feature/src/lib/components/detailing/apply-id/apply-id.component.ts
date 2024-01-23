/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ApplyIdInfo } from '../../../models/apply-id-model';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ApplyConduitIdReturnCodes, ApplyEquipmentDeviceIdReturnCodes } from '../../../models/apply-id-return-codes';
import { Observable, Subscription } from 'rxjs';
import { APPLY_ID_FACADE_TOKEN, IApplyIdFacade } from '../../../../../../data-access/src/lib/domain/facades-models/apply-id-facade';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';

@Component({
  selector: 'sysque-apply-id',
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
  alertType: string;
  warningMessage: string;
  alertHeight = 264;
  nonAlertHeight = 208;
  alertWidth = 416;
  nonAlertWidth = 320;

  constructor(@Inject(APPLY_ID_FACADE_TOKEN) private applyIdFacade: IApplyIdFacade,
  @Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade) {
    this.verifySelection();
  }

  ngOnInit(): void {
    this.toolbeltFacade.showWindow();
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  closeWindow() {
    this.visible = false;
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
        this.showAlert('<b>Success</b>&nbsp Conduit ID successfully applied.', AlertType.Success);
      } else if (response == ApplyEquipmentDeviceIdReturnCodes.Success) {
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
    this.applyIdFacade.windowResize(this.alertHeight, this.alertWidth);
    this.width = this.alertWidth;
    this.height = this.alertHeight;
    this.warningMessage = message;
    this.alertType = alertType;
  }

  hideAlert() {
    this.applyIdFacade.windowResize(this.nonAlertHeight, this.nonAlertWidth);
    this.warningMessage = '';
    this.width = this.nonAlertWidth;
    this.height = this.nonAlertHeight;  
  }

  verifySelection() {
    this.validSelection$ = this.applyIdFacade.validateApplySelection();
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
    this.applyIdFacade.applyIdClick(this.id);
  }

  ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
    if (this.validSelectionSubscription) {
      this.validSelectionSubscription.unsubscribe();
    }
  }
}
