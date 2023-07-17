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

import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import moment from 'moment';
import { ForecastRequestModel } from '../../models/requests/forecast-request';
import { ErrorService } from '../../services/error.service';
import { ReportsService } from '../../services/reports.service';
import { StateService } from '../../services/state.service';
import { BehaviorSubject } from 'rxjs';

@Component({
    selector: 'app-forecast-selection',
    templateUrl: './forecast-selection.component.html',
    styleUrls: ['./forecast-selection.component.scss']
})

export class ForecastSelectionComponent implements OnInit, OnDestroy {
    @Output() embedReport: EventEmitter<ForecastRequestModel> = new EventEmitter();

    public forecastReq: ForecastRequestModel = new ForecastRequestModel();
    public forecastForm: FormGroup;

    public itemList: string[] = [];
    public totalItems: number = 0;
    public maxItems: number = 101; /* REPLACE WITH TOTAL ITEMS FROM DB */
    public currentPage: number = 1;
    public maxPage: number = 2; /* REPLACE WITH TOTAL PAGES FROM API */
    public filterText: string;
    public loading = new BehaviorSubject<boolean>(false);

    constructor(
        public stateService: StateService,
        public errorService: ErrorService,
        public reportService: ReportsService
    ) { }

    ngOnInit(): void {
        this.getCommoditiesForDropdown(1);

        this.forecastForm = new FormGroup({
            // forecastAggregation: new FormControl(this.forecastReq.userInputType, [Validators.required]),
            forecastProductOrCommodity: new FormControl(null, [Validators.required]),
            forecastDateRange: new FormControl(
                [new Date('2016-06-02'), new Date(moment().format('YYYY-MM-DD'))],
                [Validators.required]),
            forecastPredictionRange: new FormControl(null, [Validators.required])
        });
    }

    ngOnDestroy(): void {
        this.forecastForm = null;
    }

    submit(): void {
        this.forecastReq.forecastType = "COMMODITY";
        this.forecastReq.forecastValue = this.forecastForm.value.forecastProductOrCommodity;
        this.forecastReq.startDate = this.forecastForm.value.forecastDateRange[0];
        this.forecastReq.endDate = this.forecastForm.value.forecastDateRange[1];
        this.forecastReq.predictionRange = this.forecastForm.value.forecastPredictionRange;

        this.embedReport.emit(this.forecastReq);
    }

    /**
     * Allows filtering of the commodities call.
     *
     * @param e
     * @memberof ForecastSelectionComponent
     */
    addFilter(e) {
        this.filterText = e.term;
        this.itemList = [];
        this.totalItems = 0;
        this.maxItems = 101;
        this.currentPage = 0;
        this.maxPage = 2;

        this.getCommoditiesForDropdown(1);
    }

    onScrollToEnd(){
        this.loadMore();
    }

    /**
     * ng-select virtual scroll function
     *
     * @param end
     * @memberof ForecastSelectionComponent
     */
    onScroll({ end }) {
        if(end + 20 >= this.totalItems) {
            this.loadMore();
        }
    }

    loadMore() {
        if (this.loading || this.maxItems <= this.totalItems) {
            return;
        }

        this.getCommoditiesForDropdown(this.currentPage + 1);
    }

    getCommoditiesForDropdown(page: number) {
      this.loading.next(true);
        this.reportService.getCommodities(page, 20, this.filterText).subscribe(x => {
            this.totalItems += x.itemCount;
            this.maxItems = x.totalItems;
            this.currentPage = x.pageNumber;
            this.maxPage = x.totalPages;

            if (this.itemList.length > 0) {
                this.itemList = [...this.itemList, ...x.items];
            }
            else {
                this.itemList = x.items;
            }

            this.loading = false;
        });
    }
}
