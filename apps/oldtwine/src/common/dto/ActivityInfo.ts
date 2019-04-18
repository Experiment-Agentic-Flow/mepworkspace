import { UserAuditChangesDto } from "./UserAuditChanges";
import { UserAuditEntriesDto } from "./UserAuditEntries";
import { ActivityFeedDto } from "./ActivityFeed";

export class ActivityInfoDto {

    auditEntries?: UserAuditEntriesDto[];
    //auditChanges?: UserAuditChangesDto[];
    activityFeeds?: ActivityFeedDto[];
}
