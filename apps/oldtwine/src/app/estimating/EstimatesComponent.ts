import { Component, OnInit, Attribute, SimpleChanges, OnChanges, Inject } from "@angular/core"
import { Location } from "@angular/common";
import { ActivatedRoute, Router } from "@angular/router"
import { EstimateDto } from "./dto/Estimate"
import { EstimateServiceClient } from "./serviceClients/EstimateServiceClient"
import { UserSystems } from "../../common/utilities/UserSystems"
import { ProjectDto } from "./dto/Project"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { EstimateButtonsComponent } from "./EstimateButtonsComponent";
import { Key } from "wijmo/wijmo";
import { DateTime } from "wijmo/wijmo";
//import { DatePipe } from '@angular/common';
import { ActivityServiceClient } from "./serviceClients/ActivityServiceClient";
import { UserAuditEntriesDto } from "../../common/dto/UserAuditEntries";
import { ActivityFeedDto } from "../../common/dto/ActivityFeed";
import { AuditChangeType } from "../../common/dto/AuditChangeType";
import { ActivityFeedsByRange } from "./ActivityFeedsByRange"
import { BehaviorSubject } from "rxjs";
import { debug } from "util";
//import { Estimate } from "app/estimating/spreadsheet/data/Estimate";
import { DateTimeFormats } from "../../../../../libs/twine-libraries/src/lib/common/localization/DateTimeFormats"
import { NomenclatureManager, NomenclatureItems } from "../../common/localization/NomenclatureManager"
import { ActivityFeedUtils } from "./ActivityFeedUtils"
import { SortingColumnHeadersLogic } from "../../common/components/SortingColumnHeaderComponent";
import { WaitingTextLogic } from "../../common/components/WaitingTextLogic";
import { LegacyTwineConfig, LegacyTwineConfigService } from "../../legacyTwineConfig";

@Component({
    selector: "estimates",
    templateUrl: "./EstimatesComponent.html",
    styleUrls: [
        "./EstimatesComponent.css",
        "../dashboard/DashboardComponent.css"
    ]
})
export class EstimatesComponent implements OnInit {
    projectId: number;
    estimates: Array<EstimateDto>;
    public project: ProjectDto;
    routerLinkForProjectInventory: string;
    estimate: EstimateDto;
    auditChanges: ActivityFeedsByRange[];
    activityFeedUtils: ActivityFeedUtils;
    getupdatedEstimate: BehaviorSubject<EstimateDto>;
    columnHeadersLogic: SortingColumnHeadersLogic<EstimateDto>;
    loadingEstimates: WaitingTextLogic;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        //private readonly locMgr: LocalizationManager,
        private readonly client: EstimateServiceClient,
        private readonly projectClient: ProjectServiceClient,
        private readonly activityClient: ActivityServiceClient,
        private readonly nomenclatureManager: NomenclatureManager,
        private readonly location: Location,
        @Inject(LegacyTwineConfigService) private readonly _legacyTwineConfig: LegacyTwineConfig,
        public readonly dateTimeFormats: DateTimeFormats,
        // Template needs it
        readonly userSystems: UserSystems) {

        //this.tabTitles = new Array<string>();
        //this.tabTitles.push(this.locMgr.getString("Generic_TabTitles_ACTIVITY", "ACTIVITY"));
        //this.tabTitles.push(this.locMgr.getString("Generic_TabTitles_DETAILS", "DETAILS"));

        this.activityFeedUtils = new ActivityFeedUtils(dateTimeFormats, this.nomenclatureAssetTypeEstimate, this.nomenclatureAssetTypeProject, this.nomenclatureThisAssetTypeEstimate, this.nomenclatureThisAssetTypeProject, this.nomenclatureAssetTypeUser);

        this.auditChanges = [];

        this.columnHeadersLogic = new SortingColumnHeadersLogic<EstimateDto>();

        this.loadingEstimates = new WaitingTextLogic("Loading Estimates list");
    }

    // Note:these fields are most likely real nomenclature, i.e. we will probably all customers to
    // rename these field in their settings.
    // Therefore, they are not something that require localization per se.

    // TODO: replace with a nomenclature manager
    get nomenclatureAssetTypeEstimate(): string {
        return this.nomenclatureManager.get(NomenclatureItems.AssetTypeEstimate);
    }

    // TODO: replace with a nomenclature manager
    get nomenclatureAssetTypeProject(): string {
        return this.nomenclatureManager.get(NomenclatureItems.AssetTypeProject);
    }

    // TODO: replace with a nomenclature manager
    get nomenclatureAssetTypeUser(): string {
        return this.nomenclatureManager.get(NomenclatureItems.AssetTypeUser);
    }

    get nomenclatureThisAssetTypeEstimate(): string {
        return this.nomenclatureManager.get(NomenclatureItems.ThisAssetTypeEstimate);
    }

    // TODO: replace with a nomenclature manager
    get nomenclatureThisAssetTypeProject(): string {
        return this.nomenclatureManager.get(NomenclatureItems.ThisAssetTypeProject);
    }

    ngOnInit(): void {
        this.getupdatedEstimate = new BehaviorSubject<EstimateDto>(this.estimate);
        this.getupdatedEstimate.subscribe((data) => {
            if (data) {
                let itemIndex = this.estimates.findIndex(item => item.id == data.id);
                this.estimates[itemIndex] = data;
                this.estimates.sort((a, b) => new Date(b.lastModifiedOn as Date).getTime() - new Date(a.lastModifiedOn as Date).getTime());
            }
        });

        this.route.paramMap
            .subscribe(params => {
                this.projectId = parseInt(Object.throwIfUndefined(params.get("projectId")));
                this.estimates = [];
                this.loadingEstimates.start();
                this.client.getForProject(this.projectId).subscribe(
                    data => {
                        this.estimates = data;
                        /*
                        if (this.estimates) {
                            this.estimates.sort((a, b) => new Date(b.lastModifiedOn as Date).getTime() - new Date(a.lastModifiedOn as Date).getTime());
                            // To set the lastest estimate selected
                            this.estimate = this.estimates[0];

                        }
                        */
                        this.loadingEstimates.stop();
                        this.columnHeadersLogic.rows = this.estimates;
                        this.columnHeadersLogic.addSort(EstimateDto.nameof("lastModifiedOn"));
                        // rows are now sorted, set selected to first one
                        if (this.estimates.length > 0)
                            this.estimate = this.estimates[0];
                    },
                    error => {
                        this.loadingEstimates.stop();
                        this.client.logError(`Error getting estimates for project: ${this.projectId}`, error);
                    }
                );

                this.projectClient.getDetails(this.projectId).subscribe(
                    // API returns data as tuple of project, role, and Connect folder items
                    data => {
                        this.project = data.item1;
                    },
                    error => {
                        this.client.logError(`Error getting estimates for project: ${this.projectId}`, error);
                    }
                );

                this.activityClient.getEstimate(this.projectId).subscribe(
                    data => {
                        let allActivityFeeds: ActivityFeedDto[] = data;

                        this.auditChanges = ActivityFeedsByRange.createActivityFeedsByRange(allActivityFeeds);

                    },
                    error => console.log(error)
                );
                this.routerLinkForProjectInventory = 'projects/' + this.projectId.toString();
                this.estimate = new EstimateDto();
            });
    }

    get prefix(): string {
        //return this.projectId ? "estimates/" : "";
        return "";
    }

    //get nomenTitle() {
    //    let title = "";
    //    if (this.project)
    //        title = this.project.isPersonal ? this.nomenclature.personalWorkspace : this.nomenclature.projectInventory;
    //    return title;
    //}

    projectInventoryNavigation() {
        this.router.navigate(['/projects/$(this.ProjectId)']);
    }

    onTabKeyAddEstimate(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.router.navigate([`/projects/${this.projectId}/estimates/create`]);
        }
    }
    doubleClick: Boolean = false;
    //Double click to view the estimate
    viewEstimateGrid() {
        this.doubleClick = true;
        return this.router.navigate([`/projects/${this.projectId}/estimates/${this.estimate.id}/spreadsheet`]);
    }

    //view estimate details in details panel

    viewEstimateDetails(x: EstimateDto) {
        this.estimate = x;
    }

    nomenclature = {
        //create: "Create",
        //projectInventory: "Project Inventory",
        //estimate: "Estimate",
        //project: "Project",
        //user: "User",
        //name: "Name",
        //modifiedBy: "Last Modified",
        //modifiedOn: "Modified Date",
        //personalWorkspace: "Personal Workspace",
        //owner: "Owner",
        //jobSize: "Job Size",
        //unit: "Unit",
        //createdBy: "Created",
        //bidDueDate: "Bid Due Date"
    }

    private SortedAuditEntries(auditdata: any[]): UserAuditEntriesDto[] {
        var newAuditEntries = auditdata.sort((c, d) => {
            return (new Date(d.timestamp as Date).getTime() - new Date(c.timestamp as Date).getTime());
        });
        return newAuditEntries;
    }

    public getEstimateName(estimateid: number): string | undefined {
        this.client.getById(estimateid).subscribe(
            data => {
                this.estimate = data;
            },
            error => console.log(error)
        );
        return this.estimate.name;
    }

    get projectName(): string | undefined {
        return this.project ? this.project.name : undefined;
    }

    private navigatingToEstimate(activity: ActivityFeedDto) {
        if (activity.changeType != AuditChangeType.SoftDelete && activity.entityId && !this.isDeleteCheck(+activity.entityId)) {
            this.router.navigate([`/projects/${this.projectId}/estimates/${activity.entityId}/spreadsheet`]);
        }
    }

    // Method to delete an estimate
    delete(id: number) {
        this.client.delete(id).subscribe(
            () => {
                this.estimates.findAndRemove(es => es.id === id);
            },
            error => console.log(error)
        );
    }

    isDeleteCheck(id: number) {
        if (this.estimates == undefined) {
            this.client.get().subscribe(
                data => {
                    this.estimates = data;
                },
                error => this.client.logError(`Error getting estimate`, error)
            );
        }
        let est: any = this.estimates.filter(v => v.id == id);
        return est[0].isDeleted;
    }
    avatar(val: string) {
        return `url(${this._legacyTwineConfig.legacyTwineURI}/tpaas/userprofile/${val}/avatar)`;
    }

    onTabKeyEstimate(event: KeyboardEvent, x: EstimateDto) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.viewEstimateDetails(x);
        }
    }

    onTabSelect() {
        let newEstimate = Object.assign({}, this.estimate);
        this.estimate = new EstimateDto();
        this.estimate = newEstimate;

    }
}

