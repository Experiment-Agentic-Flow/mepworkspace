/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AlertType } from '../../enums/alert-types';
import { LocalStorageService } from 'libs/sysque/toolbelt/utils/src/lib/local-storage/local-storage.service';

@Component({
  selector: 'sysque-add-new-specification',
  templateUrl: './sysque-add-new-specification.component.html',
  styleUrls: ['./sysque-add-new-specification.component.scss'],
})
export class SysQueAddNewSpecification {
    @Input() visible: boolean;
    @Input() applicationTitle: string;
    @Input() componentTitle: string;
    @Input() width: number; //360
    @Input() height: number; //238
    @Input() dragEnabled: boolean;
    @Input() hideOnOutsideClick: boolean;
    @Output() close = new EventEmitter();
    specificationName: string = '';
    isAddButtonDisabled: boolean = true;
    isAddNameValid: boolean = true;
    warningMessage: string;
    alertType: string;
    alertHeight = 338;
    nonAlertHeight = 282;

    constructor(public localStorageService: LocalStorageService) {
        this.dragEnabled = true;
        this.visible = true;
    }

    onUserInputChanged() {
        this.validateAddButton();
    }

    validateAddButton() {
        this.isAddNameValid = /^[a-zA-Z]/.test(this.specificationName);
        this.isAddButtonDisabled = !this.isAddNameValid;
        if (!this.isAddNameValid) {
            this.showAlert('Name must start with alphabetic character', AlertType.Info);
        }
        if (this.specificationName.trim() === '' || this.isAddNameValid) {
            this.hideAlert();
        }
    }

    showAlert(message: string, alertType: string) {
        this.height = this.alertHeight;
        this.warningMessage = message;
        this.alertType = alertType;
    }

    hideAlert() {
        this.warningMessage = '';
        this.height = this.nonAlertHeight;
    }

    closeWindow() {
        this.visible = false;
        this.close.emit();
    }

    addNewSpecification(){
        this.closeWindow();
    }
}