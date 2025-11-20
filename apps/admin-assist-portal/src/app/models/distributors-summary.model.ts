import { SummaryCounters } from "./summary-counters.model";

export interface DistributorsSummary {
    lastRefreshedDateTimeUtc: string;
    lastCacheRefresh: Date;
    summaryCounters: Array<SummaryCounters>; 
}