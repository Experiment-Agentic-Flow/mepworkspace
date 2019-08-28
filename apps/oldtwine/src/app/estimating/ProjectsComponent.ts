import { Component } from "@angular/core"
import { Location } from "@angular/common"
import { Router } from "@angular/router"
import { ProjectDto } from "./dto/Project"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { UserSystems } from "../../common/utilities/UserSystems"
import { LocalizationManager } from "../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"

@Component({
    selector: "projects",
    templateUrl: "./ProjectsComponent.html",
    styleUrls: [
        "./ProjectsComponent.css"
    ]
})
export class ProjectsComponent {
    busy = false;
    showFilter: boolean;
    showList: boolean;
    private typeOptions: any;

    constructor(public client: ProjectServiceClient,
        private readonly locMgr: LocalizationManager,
        private readonly location: Location,
        private readonly router: Router,
        readonly userSystems: UserSystems) {

        // Set status
        this.busy = this.client.busy;

        if (this.client.hasOwnProperty("projectsLoaded")) {
            this.client.projectsLoaded.subscribe(() => this.busy = false);
        }
    }

    public getElementText = LocalizationManager.getElementText;

    private getProjectThumbnail(id) {
        return this.location.prepareExternalUrl(`api/${this.client.baseRequestUri}/${id}/thumbnail`);
    }

    delete(project: ProjectDto) {
        this.client.delete(Object.throwIfUndefined(project.id)).subscribe(
            data => {
                this.client.projectDeleted(project);
            },
            error => console.log(error)
        );
    }
    toggleOption(e) {
        if (e.srcElement.childNodes.length===3)
        e.srcElement.childNodes[1].classList.add('optionContentShow');
    }
    removeClass(e) {
        console.log(e)
        if (e.target.className.includes('optionContentShow'))
            e.target.classList.remove('optionContentShow');
        if (e.path[2].className.includes('optionContentShow'))
            e.path[2].classList.remove('optionContentShow');
    }
    clearOptions() {
        for (let i = 0; i < document.getElementsByName('Options').length; i++) {
            if (document.getElementsByName('Options')[i].className.includes('optionContentShow')) {
                document.getElementsByName('Options')[i].classList.remove('optionContentShow');
            }
        }
        console.log();
    }
    addMembers(id) {
        this.router.navigate([`/projects/${id}/members`]);
    }
    consoleMe() {
        console.log('newcheckcode')
    }
    deleteMe(id) {
        console.log(id)
    }
    filtersOn = false;

    toggleFilters() {
        this.filtersOn = !this.filtersOn;
    }

    toggleFilter() {
        this.showFilter = !this.showFilter;
    }

    toggleList() {
        this.showList = !this.showList;
    }

    get baseRequestUri(): string {
        return this.location.prepareExternalUrl(`api/${this.client.baseRequestUri}`);
    }
}
