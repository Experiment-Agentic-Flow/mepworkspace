import { Component } from "@angular/core";
import { Location } from "@angular/common";
import { Router } from "@angular/router";
import { Globalize } from "wijmo/wijmo";
import { ProjectServiceClient } from "../estimating/serviceClients/ProjectServiceClient";
import { EstimateServiceClient } from "../estimating/serviceClients/EstimateServiceClient";
import { UserRecentContentDto } from "../../common/dto/UserRecentContent";
import { UserAuditChangesDto } from "../../common/dto/UserAuditChanges";
import { UserAuditEntriesDto } from "../../common/dto/UserAuditEntries";
import { ActivityFeedDto } from "../../common/dto/ActivityFeed";
import { AuditChangeType } from "../../common/dto/AuditChangeType";
import { UserSystems } from "../../common/utilities/UserSystems";
import { EstimateDto } from "../estimating/dto/Estimate";
import { ActivityServiceClient } from "../estimating/serviceClients/ActivityServiceClient";
//import { ActivityInfoDto } from "common/dto/ActivityInfo";
import { forEach } from "@angular/router/src/utils/collection";
import { ProjectDto } from "../estimating/dto/Project";
//import { DatePipe } from '@angular/common';
import { ActivityFeedsByRange } from "../estimating/ActivityFeedsByRange"
import { ActivityFeedUtils } from "../estimating/ActivityFeedUtils"
import { NomenclatureManager, NomenclatureItems } from "../../common/localization/NomenclatureManager"
import { DateTimeFormats } from "../../../../../libs/twine-libraries/src/lib/common/localization/DateTimeFormats"
import { LocalizationManager } from "../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"
import { DropdownItem } from "../../common/components/BaseDropdown"
import { SortingColumnHeadersLogic } from "../../common/components/SortingColumnHeaderComponent";

// Workspace Dashboard component
@Component({
    selector: "dashboard",
    templateUrl: "./DashboardComponent.html",
    styleUrls: [
        "./DashboardComponent.css"
    ]
})
export class DashboardComponent {
    sortColumn: string;
    //activityInfo: ActivityInfoDto[];
    estTypeId = EstimateDto.typeId.toLowerCase();
    projectTypeId = ProjectDto.typeId.toLowerCase();

    // TODO: LOC the right way
    //changeType = ['Unspecified', ' created new ', 'deleted the ', 'deleted the ', ' updated the ', 'Others']
    sortMode: boolean;
    activityFeedUtils: ActivityFeedUtils;
    getElementText = LocalizationManager.getElementText;
    menuItems: any[] = [];

    columnHeadersLogic: SortingColumnHeadersLogic<UserRecentContentDto>;

    constructor(
        private readonly client: ProjectServiceClient,
        private readonly estimateClient: EstimateServiceClient,
        private readonly activityClient: ActivityServiceClient,
        private readonly location: Location,
        private readonly router: Router,
        private readonly nomenclatureManager: NomenclatureManager,
        public readonly dateTimeFormats: DateTimeFormats,
        readonly userSystems: UserSystems) {

        if (!this.client.myProject)
            this.client.foundPersonal.subscribe(data => this.updateCreateEstimateLink(data));

        this.sortMode = true;
        this.sortColumn = "lastModified";

        let fieldNameDateAdded = "lastModified";
        this.columnHeadersLogic = new SortingColumnHeadersLogic<UserRecentContentDto>();
        this.columnHeadersLogic.addSort(fieldNameDateAdded);

        this.auditChanges = [];
        this.activityFeedUtils = new ActivityFeedUtils(dateTimeFormats, this.nomenclatureAssetTypeEstimate, this.nomenclatureAssetTypeProject, this.nomenclatureThisAssetTypeEstimate, this.nomenclatureThisAssetTypeProject, this.nomenclatureAssetTypeUser);
        this.getRecentContent();

        if (this.client.hasOwnProperty("projectsLoaded"))
            this.client.projectsLoaded.subscribe(() => this.onProjectsLoaded());
    }

    ngOnInit() {
        let item = new DropdownItem(LocalizationManager.getElementText("Generic_Project"));
        item.url = "/projects/create/dashboard";
        this.menuItems.push(item);

        this.genericEstimate = LocalizationManager.getElementText("Generic_Estimate");
        item = new DropdownItem(this.genericEstimate);
        item.url = "javascript:void(0)";
        item.disabled = true;
        this.menuItems.push(item);

        item = new DropdownItem(LocalizationManager.getElementText("DashboardComponent_Report"));
        item.url = "/dashboard";
        this.menuItems.push(item);

        item = new DropdownItem(LocalizationManager.getElementText("DashboardComponent_CostModel"));
        item.url = "/dashboard";
        this.menuItems.push(item);

        if (!this.client.busy && this.client.hasOwnProperty("projectsLoaded"))
            this.onProjectsLoaded();

        if (this.client.myProject)
            this.updateCreateEstimateLink(Object.throwIfUndefined(this.client.myProject.id));
    }

    private onProjectsLoaded() {
        this.getAuditChanges();
    }

    private updateCreateEstimateLink(projectId: number) {
        const item = this.menuItems.mustFind(i => i.text === this.genericEstimate);
        item.url = `/projects/${projectId}/estimates/create/dashboard`;
        item.disabled = false;
    }

    private genericEstimate: string;

    private _recentContent: UserRecentContentDto[];
    public auditChanges: ActivityFeedsByRange [];
    private _auditEntries:UserAuditEntriesDto[];

    get nomenclatureAssetTypeEstimate(): string {
        return this.nomenclatureManager.get(NomenclatureItems.AssetTypeEstimate);
    }

    get nomenclatureAssetTypeProject(): string {
        return this.nomenclatureManager.get(NomenclatureItems.AssetTypeProject);
    }

    get nomenclatureThisAssetTypeEstimate(): string {
        return this.nomenclatureManager.get(NomenclatureItems.ThisAssetTypeEstimate);
    }

    get nomenclatureThisAssetTypeProject(): string {
        return this.nomenclatureManager.get(NomenclatureItems.ThisAssetTypeProject);
    }

    get nomenclatureAssetTypeUser(): string {
        return this.nomenclatureManager.get(NomenclatureItems.AssetTypeUser);
    }

    get recentContent(): UserRecentContentDto[] {
        return this._recentContent;
    }

    sortRecentRegister(key, order) {
        this.sortColumn = key;
        if ((this.sortMode && order === "asc") || (!this.sortMode && order === "desc")) {
            this.sortMode = !this.sortMode
        } else {
            if (order === "asc")
                this.sortMode = true;
            else
                this.sortMode = false;
        }
        this.sortRecent(p => p[key], this.sortMode);

    }

    avatar(val) {
        return `url(${this.location.prepareExternalUrl("/tpaas/userprofile/" + val + "/avatar")})`;
    }

    sortRecent<T>(prop: (c: UserRecentContentDto) => T, order: true | false): void {
        this._recentContent.sort((a, b) => {
            let propa: any;
            let propb: any;
            if (typeof prop(a) == "string" && prop(a) && prop(b)) {
                propa = prop(a).toString().toLowerCase();
                propb = prop(b).toString().toLowerCase();
            } else {
                propa = prop(a);
                propb = prop(b);
            }

            if (propa < propb)
                return -1;
            if (propa > propb)
                return 1;
            return 0;
        });

        if (!order) {
            this._recentContent.reverse();
        }
    }

    private getRecentContent() {
        this.client.getRecents().subscribe(
            data => {
                this._recentContent = data;
                this.columnHeadersLogic.rows = this._recentContent;
            },
            error => console.log(error)
        );
    }

    navigatingToDocument(x: UserRecentContentDto) {
        let id = x.contentId == undefined ? 0 : parseInt(x.contentId);
        switch (x.contentTypeId) {
            case EstimateDto.typeId.toLowerCase():
                this.estimateClient.getById(id).subscribe(
                    data => {
                        if (data) {
                            let projectId = 0;
                            if (data.projectId)
                                projectId = data.projectId;

                            this.activityFeedUtils = new ActivityFeedUtils(this.dateTimeFormats, this.nomenclatureAssetTypeEstimate, this.nomenclatureAssetTypeProject, this.nomenclatureThisAssetTypeEstimate, this.nomenclatureThisAssetTypeProject, this.nomenclatureAssetTypeUser, "Project", projectId.toString());
                            return this.router.navigate([`/projects/${data.projectId}/estimates/${id}/spreadsheet`]);
                    }
                },
                error => {
                    this.client.logError("Error getting estimate", error);
                }
            );
            break;

        case ProjectDto.typeId.toLowerCase():
            this.client.getById(id).subscribe(
                data => {
                    if (data) {
                        let projectId = 0;
                        if (data.id)
                            projectId = data.id;
                        this.activityFeedUtils = new ActivityFeedUtils(this.dateTimeFormats, this.nomenclatureAssetTypeEstimate, this.nomenclatureAssetTypeProject, this.nomenclatureThisAssetTypeEstimate, this.nomenclatureThisAssetTypeProject, this.nomenclatureAssetTypeUser, "Project", projectId.toString());
                        return this.router.navigate([`/projects/${data.id}`]);
                    }
                },
                error => {
                    this.client.logError("Error getting project", error);
                }
            );
            break;

            // TODO: More cases for navigate to other documents like cost models etc
        }
    }

    private getProjectName(projectId): string {
        const pi = this.client.getFromCache(projectId);
        return pi && pi.name ? pi.name : "";
    }

    private getAuditChanges() {
        this.activityClient.get().subscribe(
            data => {
                let allActivityFeeds: ActivityFeedDto[] = data;
                allActivityFeeds.forEach(feed => {
                    feed.projectName = this.getProjectName(Object.throwIfUndefined(feed.projectId));
                });

                this.auditChanges = ActivityFeedsByRange.createActivityFeedsByRange(allActivityFeeds);
            },
            error => console.log(error)
        );
    }
}
