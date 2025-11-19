import { SummaryCounters } from "./summary-counters.model";

export interface DistributorsSummary {
    lastRefreshedDateTimeUtc: string;
    cacheExpires: Date;
    summaryCounters: Array<SummaryCounters>; 
}