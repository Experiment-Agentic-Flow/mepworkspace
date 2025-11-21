import { SummaryCounters } from "./summary-counters.model";

export interface DistributorSummary {
    lastRefreshedDateTimeUtc: string;
    lastCacheRefresh: Date;
    summaryCounters: Array<SummaryCounters>; 
}