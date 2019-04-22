import { ActivityFeedDto } from "../../common/dto/ActivityFeed";
import { ActivityRanges, ActivityRangeType } from "./ActivityRanges"

export class ActivityFeedsByRange {
    //type: ActivityRangeType;
    //activityFeeds: ActivityFeedDto[];

    constructor(public type: ActivityRangeType, public activityFeeds: ActivityFeedDto[]) {}

    static createActivityFeedsByRange(allActivityFeeds: ActivityFeedDto[]): ActivityFeedsByRange[] {
        let types = [
            ActivityRangeType.Today,
            ActivityRangeType.Yesterday,
            ActivityRangeType.EarlierThisWeek,
            ActivityRangeType.LastWeek,
            ActivityRangeType.EarlierThisMonth,
            ActivityRangeType.LastMonth,
            ActivityRangeType.EarlierThisYear];

        let activityFeedsByRanges: ActivityFeedsByRange[] = [];

        types.forEach(type => {
            let activityFeedsByRange = new ActivityFeedsByRange(type, []);
            activityFeedsByRanges.push(activityFeedsByRange);
        });

        let activityRanges = new ActivityRanges();

        allActivityFeeds.forEach(af => {
            if (af.timestamp) {
                if (typeof af.timestamp === "string")
                    af.timestamp = new Date(af.timestamp);

                let type = activityRanges.getActivityRangeTypeFromTimestamp(af.timestamp);
                let activityFeedsByRange = activityFeedsByRanges.firstOrDefault(bucket => bucket.type == type);
                if (activityFeedsByRange)
                    activityFeedsByRange.activityFeeds.push(af);
            }
        });


        return activityFeedsByRanges;
    }

}
