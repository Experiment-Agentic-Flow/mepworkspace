import { Component, OnInit, ViewChild, Inject } from "@angular/core"
import { Location } from "@angular/common";
import { HttpErrorResponse } from "@angular/common/http"
import { Router } from "@angular/router"
import { Key } from "wijmo/wijmo"

import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { ProjectTypeServiceClient } from "./serviceClients/ProjectTypeServiceClient"
import { ProjectArchitectServiceClient } from "./serviceClients/ProjectArchitectServiceClient"
import { ProjectClientServiceClient } from "./serviceClients/ProjectClientServiceClient"
import { RoleServiceClient } from "../../common/serviceClients/RoleServiceClient"
import { UserServiceClient } from "../../common/serviceClients/UserServiceClient"
import { forkJoin } from "rxjs"

import { InvitePersonsLogic, ProjectRole, PersonToInvite } from "./InvitePersonsLogic"
import { ProjectCreationLogic, WizardHelper } from "./ProjectCreationLogic"
import { NameSearchType, SuggestionSelection } from "../../../../../libs/twine-libraries/src/lib/common/autoComplete/SearchProviders"
import { UserSystems } from "../../common/utilities/UserSystems"
import { FileHelper } from "../../common/utilities/FileHelper"
import { ProjectArchitectDto } from "./dto/ProjectArchitect"
import { ProjectClientDto } from "./dto/ProjectClient"
import { ProjectTypeDto } from "./dto/ProjectType";

import { LocalizationManager } from "../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"
import { NomenclatureManager, NomenclatureItems } from "../../common/localization/NomenclatureManager"
import { ProjectDto } from "./dto/Project";
import { ErrorMessagesComponent } from "../../common/components/ErrorMessagesComponent";
import { DateTimeFormats } from "../../../../../libs/twine-libraries/src/lib/common/localization/DateTimeFormats"
import { LegacyTwineConfigService, LegacyTwineConfig } from "../../legacyTwineConfig";

@Component({
    selector: "project-creation",
    templateUrl: "./ProjectCreationComponent.html",
    styleUrls: [
        "../../common/components/TextInputComponent.css",
        "./ProjectCreationComponent.css"
    ],
    host: {
        "(document:keyup)": "onKeyUp($event)"
    }
})
export class ProjectCreationComponent extends ProjectCreationLogic implements OnInit {
    @ViewChild(ErrorMessagesComponent, { static: true }) errorMessagesComponent: ErrorMessagesComponent;

    // See https://stackoverflow.com/questions/4908171/how-to-show-local-picture-in-web-page for showing local picture in web page
    private readonly _reader = new FileReader();

    // Keep image source in state
    public imgSrc: string;

    public dashboardPath: string;
    public showMessageMode: string;
    public personalProject: ProjectDto;
    getElementText = LocalizationManager.getElementText;

    constructor(
        private readonly location: Location,
        private readonly router: Router,
        private readonly userSystems: UserSystems,
        // Use client manager?
        private readonly projectClient: ProjectServiceClient,
        private readonly typeClient: ProjectTypeServiceClient,
        private readonly architectClient: ProjectArchitectServiceClient,
        private readonly clientClient: ProjectClientServiceClient,
        private readonly roleClient: RoleServiceClient,
        private readonly userClient: UserServiceClient,
        public readonly dateTimeFormats: DateTimeFormats,
        public readonly nomenclatureManager: NomenclatureManager,
        @Inject(LegacyTwineConfigService) private readonly _legacyTwineConfig: LegacyTwineConfig) {

        super();
        // this is declared in the base class
        this.nomenclatureManager = nomenclatureManager;

        this.showMessageMode = "";
        this.imgSrc = "";
        this.dashboardPath = "/projects/create/dashboard";

        this.locationSearchProvider.client = this.projectClient;

        // When the image is loaded we will set it as source of our img tag
        this._reader.onloadend = () => this.imgSrc = this.getSourceFromReader();

        if (this.projectClient.hasOwnProperty("projectsLoaded"))
            this.projectClient.projectsLoaded.subscribe(() => this.onProjectsLoaded());
    }

    ngOnInit() {
        if (this.projectClient.hasOwnProperty('checkPersonal')) {
            this.projectClient.checkPersonal().subscribe(
                data => {
                    this.personalProject = data.item1;
                    this.projectClient.setPersonal(data.item1);
                },
                error => {
                    this.projectClient.logError("Error checking personal project", error);
                }
            );
        }

        if (!this.projectClient.busy && this.projectClient.hasOwnProperty("projectsLoaded"))
            this.onProjectsLoaded();

        // Product management has decided that project names no longer need to be unique

        this.typeClient.get().subscribe(
            data => {
                // TODO: since project type is (currently) considered optional, we will include blank
                if (!data.firstOrDefault(pt => pt.name == "")) {
                    const type: ProjectTypeDto = { id: -1, name: "" };
                    data.splice(0, 0, type);
                }

                this.types = data;
            },
            error => this.typeClient.logError("Error getting project types", error));
    }

    get projectName(): string {
        let name = "";

        if (this.name.value)
            name = this.name.value;

        return name;
    }

    // TODO: replace with a nomenclature manager
    get nomenclatureAssetTypeProject(): string {
        return this.nomenclatureManager.get(NomenclatureItems.AssetTypeProject);
    }

    private onProjectsLoaded() {
        this.myProject = this.projectClient.myProject == undefined ? this.personalProject : this.projectClient.myProject;

        forkJoin(
            this.userClient.get(),
            this.roleClient.get(),
        ).subscribe(
            results => {
                const users = results[0];
                const roles = results[1];

                this.invitePersonsLogic.setRoles(roles);
                this.members = users;
                this.setEveryOne();
            },
            error => {
                this.roleClient.logError("Error getting roles", error);
                this.userClient.logError("Error getting users", error);
            }
        );
    }

    // Step 1 stuff
    // Shortcut
    private get preview() {
        return document.getElementById("img") as HTMLImageElement;
    }

    private getSourceFromReader(): string {

        if (typeof (this._reader.result) === "string")
            return Object.throwIfUndefined<string>(this._reader.result);

        return "";
    }

    setFile(event) {
        super.setFile(event);
        if (this.file) {
            // Load image as a base64 encoded URI
            this._reader.readAsDataURL(this.file);
        }
    }

    onDragOver(event) {
        event.dataTransfer.dropEffect = "copy";
        event.preventDefault();
    }

    onDrop(event) {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (FileHelper.isImageFile(file.name)) {
            this.file = file;
            this._reader.readAsDataURL(this.file);
        }
    }

    public fileBrowse() {
        const fileInput = document.querySelector("#file") as HTMLInputElement;
        if (!this.file) {
            fileInput.click();
        }
    }

    public fileRemove() {
        const fileInput = document.querySelector("#file") as HTMLInputElement;
        if (this.file) {
            // Remove file from input and state
            fileInput.value = "";
            this.imgSrc = "";
            this.file = null;
        }
    }

    onTabKeyFileBrowse(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.fileBrowse();
        }
    }

    onTabKeyFileRemove(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.fileRemove();
        }
    }

    onChangeProjectType(selected: any): void {
        if (selected !== null) {
            const value: any = selected.id;
            if (value != undefined) {
                this.type = value;
            }
        }
    }

    // Step 2 stuff
    private readonly invitePersonsLogic = new InvitePersonsLogic(this.userSystems, this._legacyTwineConfig);

    private setEveryOne() {
        this.searchPersonLogic.init(this.members);
        this.searchPersonLogic.personSelected.subscribe(person => this.addPerson(person));

        this.invitePersonsLogic.location = this.location;
        this.invitePersonsLogic.init();

        // Load architects
        this.architectClient.get().subscribe(
            data => {
                this.architectSearchProvider.setItems(data);
                //console.log(`pcc recv ${data.length} archs`);
            },
            error => this.architectClient.logError("Error getting architects", error));

        // Load clients
        this.clientClient.get().subscribe(
            data => {
                this.clientSearchProvider.setItems(data);
                //console.log(`pcc recv ${data.length} clients`);
            },
            error => this.architectClient.logError("Error getting customer clients", error));
    }

    private addPerson(person: any) {
        const isEmail = typeof person === "string";
        if (!this.invitePersonsLogic.hasPerson(person, isEmail)) {
            // EMS doesn't store user avatar, so get it from TPaaS UserProfile
            this.invitePersonsLogic.addPersonNoDup(person, isEmail);
        }
    }

    onTabKeySkip(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.next();
        }
    }

    setSwitchOnOrOff() {
        //this.inviteAll = !this.inviteAll;
    }

    onTabKeySwitchGroup(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.setSwitchOnOrOff();
        }
    }

    // Step 3 stuff
    // These four are for suggestion selected
    onLocation(selected: SuggestionSelection) {
        if (selected.sender === this.consts.autoCompleteIds.location) {
            const value = selected.suggestion.getValue();
            if (value && value.length > 0)
                this.locationLogic.value = value;
        }
    }

    onArchitect(selected: SuggestionSelection) {
        this.architect = (selected.suggestion as NameSearchType<ProjectArchitectDto>).getValue();
        this.architectLogic.value = Object.throwIfUndefined(this.architect.name);
    }

    onClientName(selected: SuggestionSelection) {
        this.client = (selected.suggestion as NameSearchType<ProjectClientDto>).getValue();
        this.clientNameLogic.value = Object.throwIfUndefined(this.client.name);
        this.clientAddressLogic.value = this.client.address ? this.client.address : "";
    }

    // Make sure client is valid
    onClientAddress(selected: SuggestionSelection) {
        if (selected.sender === this.consts.autoCompleteIds.clientAddress && this.client) {
            const address = selected.suggestion.getValue();
            this.clientAddressLogic.value = address;
            this.updateClientAddress(address);
        }
    }

    onSuggestionEntered(id: string) {
        // id must match those in template
        switch (id) {
            case this.consts.autoCompleteIds.architect:
                if (this.architectLogic.hasValue)
                    this.addUpdateArchitect(this.architectLogic.value);
                break;
            case this.consts.autoCompleteIds.clientName:
                if (this.clientNameLogic.hasValue)
                    this.addUpdateClient(this.clientNameLogic.value);
                break;
            case this.consts.autoCompleteIds.clientAddress:
                // Make sure client is valid
                if (this.clientAddressLogic.hasValue && this.client)
                    this.updateClientAddress(this.clientAddressLogic.value);
                break;
        }
    }

    private addUpdateArchitect(name: string) {
        const nameof = <T>(name: keyof T) => name;
        const create = WizardHelper.prepareAddUpdate(this, name, nameof<ProjectCreationComponent>("architect"), this.architectSearchProvider);

        // TODO: Feedback
        if (create === WizardHelper.Create) {
            // Add new architect
            this.architect = new ProjectArchitectDto();
            this.architect.name = name;

            this.architectClient.add(this.architect).subscribe(
                data => {
                    this.architect = data as ProjectArchitectDto;
                    this.architectSearchProvider.addItem(this.architect);
                    this.architectSearchProvider.reloadSuggestions();
                },
                error => this.architectClient.logError(`Error adding architect: ${name}`, error));
        } else if (create === WizardHelper.Update) {
            // Update name of existing architect
            this.architectClient.update(Object.throwIfUndefined(this.architect.id), this.architect).subscribe(
                () => this.architectSearchProvider.reloadSuggestions(),
                error => this.architectClient.logError(`Error updating name for architect: ${this.architect.id}`, error));
        }
    }

    private addUpdateClient(name: string) {
        const nameof = <T>(name: keyof T) => name;
        const create = WizardHelper.prepareAddUpdate(this, name, nameof<ProjectCreationComponent>("client"), this.clientSearchProvider);

        // TODO: Feedback
        if (create === 2) {
            // Add new client
            this.client = new ProjectClientDto();
            this.client.name = name;

            this.clientClient.add(this.client).subscribe(
                data => {
                    this.client = data as ProjectClientDto;
                    this.clientSearchProvider.addItem(this.client);
                    this.clientSearchProvider.reloadSuggestions();
                },
                error => this.clientClient.logError(`Error adding customer's client: ${name}`, error));
        } else if (create === 1) {
            // Update name of existing architect
            this.clientClient.update(Object.throwIfUndefined(this.client.id), this.client).subscribe(
                () => this.clientSearchProvider.reloadSuggestions(),
                error => this.clientClient.logError(`Error updating name for customer's client: ${this.client.id}`, error));
        }
    }

    private updateClientAddress(address: string) {
        this.client.address = address;
        this.clientClient.update(Object.throwIfUndefined(this.client.id), this.client).subscribe(
            () => { },
            error => this.clientClient.logError(`Error updating address for client '${this.client.name}'`, error));
    }

    // TODO: Complete unit
    onChangeUnitType(selected: any): void {
        if (selected !== null) {
            const value: any = selected.id;
            if (value > 0) {
                //this.type = value;
            }
        }
    }

    private createProject() {
        // Use form to post data
        const formData = new FormData();

        // Step 1
        formData.append("name", this.name.value.trim());
        if (this.file)
            formData.append("file", this.file, this.file.name);
        if (this.code.hasValue)
            formData.append("code", this.code.value);
        if (this.type)
            formData.append("type", this.type.toString());

        // Step 2
        // Prefer inviteAll to inviteMembers
        if (this.inviteAll) {
            formData.append("inviteAll", true.toString());
        }
        else if (this.invitePersonsLogic.listedPersons.length > 1) {
            // Construct inviteMembers from InvitePersonsLogic
            this.inviteMembers = this.invitePersonsLogic.mergePersons();
            formData.append("inviteMembers", this.inviteMembers);
        }

        // Step 3
        if (this.locationLogic.hasValue)
            formData.append("location", this.locationLogic.value);
        if (this.architect && this.architect.id)
            formData.append("architect", Object.throwIfUndefined(this.architect.id).toString());
        if (this.startDate) {
            // Must convert JS Date to JSON or C# DateTimeOffset fails to parse
            formData.append("startDate", this.startDate.toJSON());
        }
        if (this.durationLogic.hasValue) {}
            formData.append("duration", this.durationLogic.value);
        if (this.client && this.client.id)
            formData.append("client", Object.throwIfUndefined(this.client.id).toString());
        if (this.size.hasValue)
            formData.append("size", this.size.value.toString());
        if (this.unit.hasValue)
            formData.append("unit", this.unit.value.toString());

        // Show status
        this.busy = true;
        // TODO: LOC
        this.showMessageMode = this.showMessageModes.creating;
        //this.message = this.nomenclature.projectPhrases.creatingProject.format(this.name.value);

        this.projectClient.create(formData).subscribe(
            data => {
                this.busy = false;
                this.showMessageMode = this.showMessageModes.created;
                //this.message = this.nomenclature.projectPhrases.createdProject.format(this.name.value);
                this.projectClient.cacheProject(data);

                // Navigate to individual project page, but don't prefix /twine by calling this.location.prepareExternalUrl
                this.router.navigate([`/projects/${data.id}`]);
            },
            error => {
                this.busy = false;
                this.projectClient.logError(`Error creating project ${this.name.value}`, error);

                if (error instanceof HttpErrorResponse) {
                    this.showMessageMode = this.showMessageModes.message;
                    this.message = error.statusText;
                    this.error = error.error;
                }
            });
    }

    // ../../common stuff
    busy = false;
    // Message to display during creation
    message: string;
    error: string;

    next() {
        const oldStep = this.step;
        super.next();

        if (this.step === oldStep) {
            this.createProject();
        }
    }


    // Location history dose n't have in  browser history object, When user right click menu to open link new tab, so that i have commented  location.back() line to redirect previous page,
    // Instead of that we get url check & manually redirect to use case page.
    cancel() {
        if (this.router.url == this.dashboardPath) {
            this.router.navigate(['/dashboard']);
        }
        else {
            this.router.navigate(['/projects']);
        }
    }

    private onKeyUp(event: KeyboardEvent) {
        switch (event.keyCode) {
            case Key.Escape:
                this.cancel();
                break;
        }
    }
    onTabKeyEscape(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.cancel();
        }
    }

    // use arrow function to capture 'this' in case this function is as passed to a child component
    public errorMessageGetter = (code: string, args: object | string[]) => {
        let message = "";
        if (code) {
            if (this.errorMessagesComponent)
                message = this.errorMessagesComponent.get(code, args);
        }

        return message;
    };

    public showMessageModes = {
        creating: "creating",
        created: "created",
        message: "message"
    }
}
