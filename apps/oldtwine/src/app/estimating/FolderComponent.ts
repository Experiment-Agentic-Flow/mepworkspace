import { Component, OnInit } from "@angular/core"
import { ActivatedRoute } from "@angular/router"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { ProjectDto } from "./dto/Project"
import { ProjectFolderTypes } from "./dto/ProjectFolderTypes"
import { ConnectFolderItemDto } from "./dto/ConnectFolderItem"
import { ConnectFolderItemWrapper, FolderLogic } from "./FolderLogic"
import { StringPair } from "./StringPair"

@Component({
    selector: 'folder',
    templateUrl: './FolderComponent.html',
    styleUrls: [
        "./FolderComponent.css"
    ]
})
export class FolderComponent implements OnInit {
    folderName: string;
    folderLogic = new FolderLogic();

    showFilter = false;
    showList = false;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly client: ProjectServiceClient) {
    }

    ngOnInit(): void {
        // Have to subscribe or going to a child folder won't work
        this.route.paramMap
            .subscribe(params => {
                this.folderLogic.routeChanged(this.route);

                // TODO: Cache project?
                this.client.getById(this.folderLogic.projectId).subscribe(
                    data => {
                        this.folderLogic.isPersonal = Object.throwIfUndefined(data.isPersonal);

                        this.client.getFolderItems(this.folderLogic.projectId, this.folderLogic.folderId).subscribe(
                            data => {
                                this.folderName = data.item1.name;

                                // Breadcrumbs and add menu items
                                this.folderLogic.createBreadcrumbs(data.item4, data.item3.length > 0 ? data.item3 : undefined, this.folderName);
                                this.folderLogic.menuItems.clear();
                                // TODO: Permission check
                                this.folderLogic.addFolderPopup();

                                this.folderLogic.items.clear();
                                data.item2.forEach((cfItem: ConnectFolderItemDto) => {
                                    if (cfItem.itemType != ProjectFolderTypes.Unknown) {
                                        const item = new ConnectFolderItemWrapper(cfItem);
                                        this.folderLogic.items.push(item);

                                        if (cfItem.itemType == ProjectFolderTypes.File) {
                                            item.action = `${this.client.apiRequestUri}/${this.folderLogic.projectId}/file?fileId=${cfItem.id}`;
                                        } else {
                                            item.action = `/projects/${this.folderLogic.projectId}/folders/${cfItem.id}`;
                                        }
                                    }
                                });

                                this.folderLogic.columnHeadersLogic.rows = this.folderLogic.items;
                            },
                            error => this.client.logError(`Error getting items for folder: ${this.folderLogic.folderId}`, error)
                        );
                    },
                    error => this.client.logError(`Error getting project ${this.folderLogic.projectId}`, error)
                );
            });
    }

    get apiRequestUri(): string {
        return this.client.apiRequestUri;
    }
}
