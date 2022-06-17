/*
* Copyright © 2021, Trimble Inc.
* All rights reserved.
*
* The entire contents of this file is protected by U.S. and
* International Copyright Laws. Unauthorized reproduction,
* reverse-engineering, and distribution of all or any portion of
* the code contained in this file is strictly prohibited and may
* result in severe civil and criminal penalties and will be
* prosecuted to the maximum extent possible under the law.
*
* CONFIDENTIALITY
*
* This source code and all resulting intermediate files, as well as the
* application design, are confidential and proprietary trade secrets of
* Trimble Inc.
*/

import { Component, OnInit } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { AlertTrigger } from "../../models/alert-trigger";
import { AlertViewModel } from "../../models/alert-view-model";

@Component({
    selector: 'app-alert-editor',
    templateUrl: './alert-editor.component.html'
})

export class AlertEditorComponent implements OnInit {
    public alertDetailsForm: FormGroup;         // Step 1
    public alertFiltersForm: FormGroup;         // Step 2
    public alertFinalDetailsForm: FormGroup;    // Step 3

    public alertEditorModel: AlertViewModel;

    AlertEditorComponent() {

    }

    ngOnInit(): void {
        this.alertEditorModel = {
            
        } as AlertViewModel

        this.alertDetailsForm = new FormGroup({
            monitorTypeValidation: new FormControl(this.alertEditorModel.monitor, [Validators.required]),
            triggerFreqValidation: new FormControl(this.alertEditorModel.trigger, [Validators.required]),
            customCountValidation: new FormControl(this.alertEditorModel.count, [Validators.minLength(1)])
        });
        this.alertFiltersForm = new FormGroup({
            selectedAdsValidation: new FormControl(this.alertEditorModel.ads, [Validators.required, Validators.minLength(1)])
        });
        this.alertFinalDetailsForm = new FormGroup({
            nameValidation: new FormControl(this.alertEditorModel.name, [Validators.required, Validators.maxLength(100)]),
            endDateValidation: new FormControl(this.alertEditorModel.notificationEndDate, [Validators.required, Validators.minLength(1)]),
        });
    }

    onTriggerFreqChange(trigFreq) {
        switch(trigFreq) {
            case AlertTrigger.daily:
                this.alertDetailsForm.get('customCountValidation').setValidators(Validators.minLength(1));
                this.alertDetailsForm.get('customCountValidation').updateValueAndValidity();

                this.alertFinalDetailsForm.get('endDateValidation').setValidators([Validators.required, Validators.minLength(1)]);
                this.alertFinalDetailsForm.get('endDateValidation').updateValueAndValidity();
                break;
            case AlertTrigger.weekly:
                this.alertDetailsForm.get('customCountValidation').setValidators(Validators.minLength(1));
                this.alertDetailsForm.get('customCountValidation').updateValueAndValidity();

                this.alertFinalDetailsForm.get('endDateValidation').setValidators([Validators.required, Validators.minLength(7)]);
                this.alertFinalDetailsForm.get('endDateValidation').updateValueAndValidity();
                break;
            case AlertTrigger.monthly:
                this.alertDetailsForm.get('customCountValidation').setValidators(Validators.minLength(1));
                this.alertDetailsForm.get('customCountValidation').updateValueAndValidity();

                this.alertFinalDetailsForm.get('endDateValidation').setValidators([Validators.required, Validators.minLength(30)]);
                this.alertFinalDetailsForm.get('endDateValidation').updateValueAndValidity();
                break;
            case AlertTrigger.count:
                this.alertDetailsForm.get('customCountValidation').setValidators([Validators.required, Validators.minLength(1)]);
                this.alertDetailsForm.get('customCountValidation').updateValueAndValidity();

                this.alertFinalDetailsForm.get('endDateValidation').setValidators([Validators.required, Validators.minLength(1)]);
                this.alertFinalDetailsForm.get('endDateValidation').updateValueAndValidity();
                break;
            default:
                break;
        }
    }
}