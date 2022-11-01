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

import { Component, OnDestroy, OnInit } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import moment from "moment";
import { ForecastRequestModel } from "../../models/requests/forecast-request";
import { ErrorService } from "../../services/error.service";
import { StateService } from "../../services/state.service";

@Component({
    selector: 'app-forecast-selection',
    templateUrl: './forecast-selection.component.html',
    styleUrls: ['./forecast-selection.component.scss']
})

export class ForecastSelectionComponent implements OnInit, OnDestroy{
    public forecastReq: ForecastRequestModel;
    public forecastForm: FormGroup;
    public validDateRange = true;
    public itemList: string[] =[];

    constructor(
        public stateService: StateService,
        public errorService: ErrorService
    ) {

    }

    ngOnInit(): void {
        this.itemList = []; // Need to get..

        this.forecastForm = new FormGroup({
            forecastAggregation: new FormControl(this.forecastReq.userInputType, [Validators.required]),
            forecastProductOrCommodity: new FormControl(this.forecastReq.userInputValue, [Validators.required]),
            forecastDateRangeStart: new FormControl(this.forecastReq.startDate, [Validators.required]),
            forecastDateRangeEnd: new FormControl(this.forecastReq.endDate, [Validators.required]),
            forecastPredictionRange: new FormControl(this.forecastReq.predictionRange, [Validators.required])
        });
    }

    ngOnDestroy(): void {
        this.forecastForm = null;
    }

    submit() {

    }

    validateDateRange(event: Date[]){
        if(moment(event[2]).diff(event[1], 'days') > 7 && event[2] <= new Date()) {
            this.validDateRange = false;
        }
        else {
            this.validDateRange = true;
        }
    }
}