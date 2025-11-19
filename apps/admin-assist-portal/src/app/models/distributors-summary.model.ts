import { SummaryCounters } from "./summary-counters.model";

export interface DistributorsSummary {
    lastRefreshedDateTimeUtc: string;
    summaryCounters: Array<SummaryCounters>; 
}