import { ActivityRanges, ActivityRangeType } from "./ActivityRanges"
import { AuditChangeType } from "../../common/dto/AuditChangeType";
import { ActivityFeedDto } from "../../common/dto/ActivityFeed";
import { DateTimeFormats } from "../../../../../libs/twine-libraries/src/lib/common/localization/DateTimeFormats"

export class ActivityFeedUtils {

    constructor(
        private dateTimeFormats: DateTimeFormats,
        private estimateTypeDisplayName: string,
        private projectTypeDisplayName: string,
        private userTypeDisplayName: string,
        private thisEstimateTypeDisplayName: string,
        private thisProjectTypeDisplayName: string,
        private contextType: string = "",
        private contextId: string = "") {

    }

    isChangeTypeUnspecified(type: number): boolean {
        return type == AuditChangeType.Unspecified;
    }

    isChangeTypeAdd(type: number): boolean {
        return type == AuditChangeType.Add;
    }

    isChangeTypeDelete(type: number): boolean {
        return type == AuditChangeType.HardDelete || type == AuditChangeType.SoftDelete;
    }

    isChangeTypeUpdate(type: number): boolean {
        return type == AuditChangeType.Update;
    }

    isChangeTypeOther(type: number): boolean {
        return type == AuditChangeType.Other;
    }


    isRangeTypeToday(type: number): boolean {
        return type === ActivityRangeType.Today;
    }

    isRangeTypeYesterday(type: number): boolean {
        return type === ActivityRangeType.Yesterday;
    }

    isRangeTypeEarlierThisWeek(type: number): boolean {
        return type === ActivityRangeType.EarlierThisWeek;
    }

    isRangeTypeLastWeek(type: number): boolean {
        return type === ActivityRangeType.LastWeek;
    }

    isRangeTypeEarlierThisMonth(type: number): boolean {
        return type === ActivityRangeType.EarlierThisMonth;
    }

    isRangeTypeLastMonth(type: number): boolean {
        return type === ActivityRangeType.LastMonth;
    }

    isRangeTypeEarlierThisYear(type: number): boolean {
        return type === ActivityRangeType.EarlierThisYear;
    }

    activityFeedShowTypeName(entry: ActivityFeedDto): boolean {
        if (entry.entityTypeName === this.contextType && entry.entityId == this.contextId)
            return false;

        return true;
    }

    activityFeedShowAsLink(entry: ActivityFeedDto): boolean {
        if (entry.changeType != undefined && this.isChangeTypeDelete(entry.changeType))
            return false;

        if (entry.isDeleted || entry.entityIsDeleted)
            return false;

        if (entry.entityTypeName === this.contextType && entry.entityId == this.contextId)
            return false;

        return entry.entityTypeName === 'Estimate' || entry.entityTypeName === 'Project';
    }

    getActivityFeedRouterLink(entry: ActivityFeedDto): string {
        if (entry.entityTypeName === 'Estimate')
            return "/projects/" + entry.projectId + "/estimates/" + entry.entityId + "/spreadsheet";
        else if (entry.entityTypeName === 'Project')
            return "/projects/" + entry.projectId;

        return "";
    }

    getActivityRangeTypeTimeFormat(type: ActivityRangeType): string {
        return this.dateTimeFormats.shortTime;
    }

    getActivityRangeTypeDateFormat(type: ActivityRangeType): string {
        if (this.isShowTimeActivityRangeType(type))
            return this.dateTimeFormats.shortDayOfWeek;

        return this.dateTimeFormats.shortDateWithoutYear;
    }

    isShowTimeActivityRangeType(type: ActivityRangeType): boolean {
        if (type === ActivityRangeType.Today || type === ActivityRangeType.Yesterday || type === ActivityRangeType.EarlierThisWeek)
            return true;

        return false;
    }

    getActivityFeedUsername(entry: ActivityFeedDto): string {
        if (entry.otherInfo) {
            let parts = entry.otherInfo.split('|');
            if (parts && parts.length > 1)
                return parts[1];
        }

        return "???";
    }

    getActivityFeedItemName(entry: ActivityFeedDto): string {
        let itemName: string = (entry.otherInfo ? entry.otherInfo.split('|')[0] : "");
        let x = 0;
        if (entry.entityTypeName == 'Project') {
            x = 1;
        }


        if (entry.entityTypeName === this.contextType && entry.entityId == this.contextId) {
            if (entry.entityTypeName == 'Project')
                return this.thisProjectTypeDisplayName;
            if (entry.entityTypeName == 'Estimate')
                return this.thisEstimateTypeDisplayName;
        }

        return itemName;
    }

    isThisType(entry: ActivityFeedDto, type: string, entityId: string): boolean {
        if (entry.entityTypeName !== type)
            return false;

        if (entry.entityId !== entityId)
            return false;

        return true;
    }

    getActivityFeedItemTypeName(entry: ActivityFeedDto): string {
        if (entry.entityTypeName === 'Estimate')
            return this.estimateTypeDisplayName;

        if (entry.entityTypeName === 'Project')
            return this.projectTypeDisplayName;

        // for add and remove User (assuming this is handled like Estimate and Project)
        if (entry.entityTypeName === 'User')
            return this.userTypeDisplayName;

        return "???";
    }

    getActivityFeedItemTypeAndItemName(entry: ActivityFeedDto): string {
        let itemName = this.getActivityFeedItemName(entry);

        if (entry.entityTypeName === 'Estimate')
            return this.estimateTypeDisplayName + " " + itemName;

        if (entry.entityTypeName === 'Project')
            return this.projectTypeDisplayName + " " + itemName;

        // for add and remove User (assuming this is handled like Estimate and Project)
        if (entry.entityTypeName === 'User')
            return this.userTypeDisplayName + " " + itemName;

        return "";
    }

}
