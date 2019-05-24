import { Component, OnInit, Inject } from "@angular/core"
import { Location } from "@angular/common";
import { ActivatedRoute, Router } from "@angular/router"
import { ProjectDto } from "./dto/Project"
import { ProjectTypeDto } from "./dto/ProjectType";
import { ProjectFolderTypes } from "./dto/ProjectFolderTypes"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { ProjectCreationLogic } from "./ProjectCreationLogic"
import { ProjectTypeServiceClient } from "./serviceClients/ProjectTypeServiceClient"
import { ProjectArchitectServiceClient } from "./serviceClients/ProjectArchitectServiceClient"
import { ProjectClientServiceClient } from "./serviceClients/ProjectClientServiceClient"
import { ActivityServiceClient } from "./serviceClients/ActivityServiceClient";
import { ConnectFolderItemDto } from "./dto/ConnectFolderItem"
import { ConnectFolderItemWrapper, FolderLogic } from "./FolderLogic"
import { LocalizationManager } from "../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"
import { ActivityFeedDto} from "../../common/dto/ActivityFeed";
import { ActivityFeedsByRange } from "./ActivityFeedsByRange"
import { ActivityFeedUtils } from "./ActivityFeedUtils"
import { NomenclatureManager, NomenclatureItems } from "../../common/localization/NomenclatureManager"
import { DateTimeFormats } from "../../../../../libs/twine-libraries/src/lib/common/localization/DateTimeFormats"
import { DropdownItem } from "../../common/components/BaseDropdown";
import { LegacyTwineConfigService, LegacyTwineConfig } from "../../legacyTwineConfig";

export class ItemModifiedBy {
    connectId: string;
    fullname: string;

    constructor(id: string, name: string,) {
        this.connectId = id;
        this.fullname = name;
    }
}

@Component({
    selector: 'project',
    templateUrl: './ProjectComponent.html',
    styleUrls: [
        "./ProjectComponent.css",
        "../dashboard/DashboardComponent.css"
    ]
})
export class ProjectComponent implements OnInit {
    //location: any;
    //changeType = ['Unspecified', ' created ', 'deleted the', 'deleted the', ' updated ','Others']
    project: ProjectDto;
    projectRole: string;
    folderLogic: FolderLogic = new FolderLogic();
    projectLogic: ProjectCreationLogic;
    //  Persons modified any item
    itemsModifiedBy: ItemModifiedBy[] = [];

    activityFeedUtils: ActivityFeedUtils;
    auditChanges: ActivityFeedsByRange[];
    showFilter = false;
    showList = false;

    constructor(
        private readonly _nomenclatureManager: NomenclatureManager,
        private readonly dateTimeFormats: DateTimeFormats,
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly client: ProjectServiceClient,
        private readonly location: Location,
        private readonly typeClient: ProjectTypeServiceClient,
        private readonly architectClient: ProjectArchitectServiceClient,
        private readonly clientClient: ProjectClientServiceClient,
        private readonly activityClient: ActivityServiceClient,
        @Inject(LegacyTwineConfigService) private readonly _legacyTwineConfig: LegacyTwineConfig)
    {
        this.auditChanges = [];
    }

    // Note:these fields are most likely real nomenclature, i.e. we will probably allow customers to
    // rename these field in their settings.
    // Therefore, they are not something that require localization per se.

    get nomenclatureAssetTypeEstimate(): string {
        return this._nomenclatureManager.get(NomenclatureItems.AssetTypeEstimate);
    }

    get nomenclatureAssetTypeProject(): string {
        return this._nomenclatureManager.get(NomenclatureItems.AssetTypeProject);
    }

    get nomenclatureThisAssetTypeEstimate(): string {
        return this._nomenclatureManager.get(NomenclatureItems.ThisAssetTypeEstimate);
    }

    get nomenclatureThisAssetTypeProject(): string {
        return this._nomenclatureManager.get(NomenclatureItems.ThisAssetTypeProject);
    }

    get nomenclatureAssetTypeUser(): string {
        return this._nomenclatureManager.get(NomenclatureItems.AssetTypeUser);
    }

    ngOnInit(): void {
        this.route.paramMap
            .subscribe(params => {
                this.folderLogic.routeChanged(this.route);

                this.activityFeedUtils = new ActivityFeedUtils(this.dateTimeFormats, this.nomenclatureAssetTypeEstimate, this.nomenclatureAssetTypeProject,
                    this.nomenclatureThisAssetTypeEstimate, this.nomenclatureThisAssetTypeProject, this.nomenclatureAssetTypeUser, "Project",
                    this.folderLogic.projectId.toString());

                this.client.getDetails(this.folderLogic.projectId).subscribe(
                    // data={project, role, items}
                    // project also has architects, clients and if personal, estimates
                    // TODO: Update cache?
                    data => {
                        this.projectLogic = new ProjectCreationLogic();
                        this.projectLogic.locationSearchProvider.client = this.client;
                        this.projectLogic.setProject(<ProjectDto>data.item1, data.item2);

                        this.projectRole = data.item2;
                        this.project = this.projectLogic.project;
                        this.getAuditChanges();
                        // Breadcrumbs and add menu items
                        this.folderLogic.isPersonal = Object.throwIfUndefined(this.project.isPersonal);
                        this.folderLogic.createBreadcrumbs(this.project);
                        this.folderLogic.menuItems.clear();

                        // TODO: Permission checks
                        this.folderLogic.addFolderPopup();
                        let item: DropdownItem;
                        if (this.project.isPersonal) {
                            item = new DropdownItem(LocalizationManager.getElementText("Generic_Estimate"));
                            item.url = `/projects/${this.folderLogic.projectId}/estimates/create`;
                        } else {
                            item = new DropdownItem(LocalizationManager.getElementText("ProjectComponent_ProjectMember"));
                            item.url = `/projects/${this.folderLogic.projectId}/members`;
                        }
                        this.folderLogic.addMenuItem(item);

                        if (data.item3) {
                            data.item3.forEach((cfItem: ConnectFolderItemDto) => {
                                if (cfItem.itemType != ProjectFolderTypes.Unknown) {
                                    const df = new ConnectFolderItemWrapper(cfItem);
                                    this.folderLogic.items.push(df);

                                    if (cfItem.itemType != ProjectFolderTypes.File) {
                                        if (cfItem.itemType === ProjectFolderTypes.Estimates) {
                                            df.action = `estimates`;
                                        }
                                        else if (cfItem.itemType === ProjectFolderTypes.EstimateFolder) {
                                            df.action = `estimates/${cfItem.estimateId}/spreadsheet`;
                                            df.name = Object.throwIfUndefined(cfItem.estimateName);
                                        }
                                        else {
                                            df.action = `folders/${cfItem.id}`;
                                        }
                                    } else {
                                        df.action = `${this.client.apiRequestUri}/${this.project.id}/file?fileId=${cfItem.id}`;
                                    }

                                    if (!this.itemsModifiedBy.any(im => im.connectId == cfItem.modifiedById)) {
                                        const imb = new ItemModifiedBy(Object.throwIfUndefined(cfItem.modifiedById), Object.throwIfUndefined(cfItem.modifiedBy));
                                        this.itemsModifiedBy.push(imb);
                                    }
                                }
                            });
                        }

                        /* Product management has decided that project names do not have to be unique
                        this.client.get().subscribe(
                            data => this.projectLogic.projects = data,
                            error => this.client.logError("Error getting projects", error));
                        */

                        // Load architects
                        this.architectClient.get().subscribe(
                            data => {
                                //console.log(`pc recv ${data.length} archs`);
                                this.projectLogic.architectSearchProvider.setItems(data);
                            },
                            error => this.architectClient.logError("Error getting architects", error));

                        // Load clients
                        this.clientClient.get().subscribe(
                            data => {
                                //console.log(`pc recv ${data.length} clients`);
                                this.projectLogic.clientSearchProvider.setItems(data);
                            },
                            error => this.architectClient.logError("Error getting customer clients", error));

                        this.typeClient.get().subscribe(
                            data => {
                                // TODO: since project type is (currently) considered optional, we will include blank
                                if (!data.firstOrDefault(pt => pt.name == "")) {
                                    const type: ProjectTypeDto = { id: -1, name: "" };
                                    data.splice(0, 0, type);
                                }
                                this.projectLogic.types = data;
                            },
                            error => this.typeClient.logError("Error getting project types", error));

                    },
                    error => this.client.logError(`Error getting project ${this.folderLogic.projectId}`, error))
            });
    }

    addMembers() {
        console.log('addme')
    }

    // For DEV only
    delete() {
        this.client.delete(Object.throwIfUndefined(this.project.id)).subscribe(
            () => {
                this.router.navigateByUrl("/projects");
            },
            error => this.client.logError(`Error deleting project: ${this.project.name}`, error)
        );
    }

    hardDelete() {
        this.client.hardDelete(Object.throwIfUndefined(this.project.id)).subscribe(
            () => {
                this.router.navigateByUrl("/projects");
            },
            error => this.client.logError(`Error hard deleting project: ${this.project.name}`, error)
        );
    }

    avatar(val: string) {
        return `url(${this._legacyTwineConfig.legacyTwineURI}/tpaas/userprofile/${val}/avatar)`;
    }

    private getAuditChanges() {
        this.activityClient.getForProject(this.project.id).subscribe(
            data => {
                let allActivityFeeds: ActivityFeedDto[] = data;

                this.auditChanges = ActivityFeedsByRange.createActivityFeedsByRange(allActivityFeeds);
            },
            error => console.log(error)
        );
    }
}

