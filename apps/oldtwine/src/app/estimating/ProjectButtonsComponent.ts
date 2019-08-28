import { Component, Input, Output, EventEmitter } from "@angular/core"
import { Router } from "@angular/router"
import { ProjectDto } from "./dto/Project"
import { ConnectFolderItemDto } from "./dto/ConnectFolderItem"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { ConnectFolderItemWrapper, FolderLogic } from "./FolderLogic"
import { LocalizationManager } from "../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"

@Component({
    selector: 'project-buttons',
    templateUrl: './ProjectButtonsComponent.html',
    styleUrls: [
        "./ProjectButtonsComponent.css"
    ]
})
export class ProjectButtonsComponent {
    @Input() folderLogic: FolderLogic;

    @Input() showFilter = false;
    @Output() showFilterChange = new EventEmitter();

    @Input() showList = false;
    @Output() showListChange = new EventEmitter();

    getElementText = LocalizationManager.getElementText;

    constructor(
        private readonly router: Router,
        private readonly client: ProjectServiceClient) {
    }

    toggleFilter() {
        this.showFilter = !this.showFilter;
        this.showFilterChange.emit(this.showFilter);
    }

    toggleList() {
        this.showList = !this.showList;
        this.showListChange.emit(this.showList);
    }

    createFolder() {
        this.folderLogic.createFolder(this.client);
    }

    setting() {
        this.router.navigate([`/projects/${this.folderLogic.projectId}/setting`]);
    }
}
