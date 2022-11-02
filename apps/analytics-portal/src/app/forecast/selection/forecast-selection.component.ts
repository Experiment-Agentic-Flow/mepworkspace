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

import { Component, EventEmitter, OnDestroy, OnInit, Output } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import moment from "moment";
import { EmbedReportViewModel } from "../../models/embed-report-view-model";
import { ForecastRequestModel } from "../../models/requests/forecast-request";
import { ErrorService } from "../../services/error.service";
import { ReportsService } from "../../services/reports.service";
import { StateService } from "../../services/state.service";
import { CommodityList } from "./temp-commodity-list";

@Component({
    selector: 'app-forecast-selection',
    templateUrl: './forecast-selection.component.html',
    styleUrls: ['./forecast-selection.component.scss']
})

export class ForecastSelectionComponent implements OnInit, OnDestroy {
    @Output() embedReport: EventEmitter<EmbedReportViewModel> = new EventEmitter();

    public forecastReq: ForecastRequestModel = new ForecastRequestModel();
    public forecastForm: FormGroup;
    public validDateRange = true;
    public itemList: string[] = [];

    constructor(
        public stateService: StateService,
        public errorService: ErrorService,
        public reportService: ReportsService
    ) {

    }

    ngOnInit(): void {
        this.itemList = CommodityList;

        this.forecastForm = new FormGroup({
            // forecastAggregation: new FormControl(this.forecastReq.userInputType, [Validators.required]),
            forecastProductOrCommodity: new FormControl(null, [Validators.required]),
            forecastDateRange: new FormControl(
                [new Date(moment().subtract(10, 'years').format('YYYY-MM-DD')),new Date(moment().format('YYYY-MM-DD'))],
                [Validators.required]),
            forecastPredictionRange: new FormControl(null, [Validators.required])
        });
    }

    ngOnDestroy(): void {
        this.forecastForm = null;
    }

    submit() {
        // this.forecastReq.userInputType = this.forecastForm.value.forecastAggregation;
        this.forecastReq.commodity = this.forecastForm.value.forecastProductOrCommodity;
        this.forecastReq.startDate = this.forecastForm.value.forecastDateRange[0];
        this.forecastReq.endDate = this.forecastForm.value.forecastDateRange[1];
        this.forecastReq.predictionRange = Number(this.forecastForm.value.forecastPredictionRange);

        this.reportService.GetCommodityForecast(this.forecastReq).subscribe((res: EmbedReportViewModel) => {
            // console.log(res);

            this.embedReport.emit(res);
        });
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