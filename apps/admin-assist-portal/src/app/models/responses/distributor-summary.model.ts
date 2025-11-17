import { SummaryCounters } from "./summary-counters.model";

export interface DistributorSummary {
    lastRefreshedDateTimeUtc: string;
    summaryCounters: Array<SummaryCounters>; 
}