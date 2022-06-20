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

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlertEditorComponent } from './alert-editor.component'
import { AlertTrigger } from '../../models/alert-trigger';
import { Validators } from '@angular/forms';

describe('AlertEditorComponent', () => {
    let component: AlertEditorComponent;
    let fixture: ComponentFixture<AlertEditorComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
        declarations: [ AlertEditorComponent ],
        providers: []
        })
        .compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(AlertEditorComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    fit('should create', () => {
        expect(component).toBeTruthy();
    });

    fit('should run onTriggerFreqChange() for daily', () => {
        expect(component).toBeTruthy();

        component.onTriggerFreqChange(AlertTrigger.daily);
        let endDateControl = component.alertFinalDetailsForm.get('endDateValidation');
        let countControl = component.alertDetailsForm.get('customCountValidation');

        expect(endDateControl.validator(endDateControl)).toEqual([Validators.required, Validators.minLength(1)]);
        expect(countControl.validator(countControl)).toEqual(Validators.minLength(1));
    });

    fit('should run onTriggerFreqChange() for weekly', () => {
        expect(component).toBeTruthy();

        component.onTriggerFreqChange(AlertTrigger.weekly);
        let endDateControl = component.alertFinalDetailsForm.get('endDateValidation');
        let countControl = component.alertDetailsForm.get('customCountValidation');

        expect(endDateControl.validator(endDateControl)).toEqual([Validators.required, Validators.minLength(7)]);
        expect(countControl.validator(countControl)).toEqual(Validators.minLength(1));
    });

    fit('should run onTriggerFreqChange() for monthly', () => {
        expect(component).toBeTruthy();

        component.onTriggerFreqChange(AlertTrigger.monthly);
        let endDateControl = component.alertFinalDetailsForm.get('endDateValidation');
        let countControl = component.alertDetailsForm.get('customCountValidation');

        expect(endDateControl.validator(endDateControl)).toEqual([Validators.required, Validators.minLength(30)]);
        expect(countControl.validator(countControl)).toEqual(Validators.minLength(1));
    });

    fit('should run onTriggerFreqChange() for count', () => {
        expect(component).toBeTruthy();

        component.onTriggerFreqChange(AlertTrigger.count);
        let endDateControl = component.alertFinalDetailsForm.get('endDateValidation');
        let countControl = component.alertDetailsForm.get('customCountValidation');

        expect(endDateControl.validator(endDateControl)).toEqual([Validators.required, Validators.minLength(1)]);
        expect(countControl.validator(countControl)).toEqual([Validators.required, Validators.minLength(1)]);
    });
});
