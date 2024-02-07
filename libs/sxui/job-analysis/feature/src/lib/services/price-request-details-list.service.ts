import { Injectable } from '@angular/core';

import { JobsResponseDataItemModel } from "@hcworkspace/sxui/job-analysis/model";
import { JobAnalysisFacade } from "@hcworkspace/sxui/job-analysis/data-access";

@Injectable({
    providedIn: 'root',
})
export class PriceRequestDetailsListService {

    constructor(private jobAnalysisFacade: JobAnalysisFacade) {
    }

    async getJobsByPriceRequestId(): Promise<JobsResponseDataItemModel[]> {
        let jobs: JobsResponseDataItemModel[] = [];
        const response = await this.loadJobs();
        jobs = [...response.data];

        for (let index = 1; jobs.length < response.totalCount; index++) {
            const nextPageResponse = await this.loadJobs(index);
            jobs = jobs.concat(nextPageResponse.data);
        }

        return jobs;
    }

    async loadJobs(
        skip = 0,
    ): Promise<{
        data: JobsResponseDataItemModel[];
        totalCount: number
    }> {
        return new Promise((resolve) => {
            this.jobAnalysisFacade.getJobsByPriceRequestId(skip * 100);
            this.jobAnalysisFacade.getJobsByPriceRequestIdErrorMessage$.subscribe((errorMessage: string) => {
                if (errorMessage) {
                    resolve({data: [], totalCount: 0});
                }
            });
            this.jobAnalysisFacade.jobs$.subscribe((response) => {
                if (response && response.data) {
                    resolve({data: response.data, totalCount: response.totalCount});
                }
            });
        });
    }
}
