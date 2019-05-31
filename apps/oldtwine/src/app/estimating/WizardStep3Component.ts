import { Component, Input } from "@angular/core"
import { ProjectCreationLogic, projectComponentConsts, WizardHelper } from "./ProjectCreationLogic"
import { TextInputLogic } from "../../common/components/TextInputLogic"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { ProjectArchitectServiceClient } from "./serviceClients/ProjectArchitectServiceClient"
import { ProjectClientServiceClient } from "./serviceClients/ProjectClientServiceClient"
import { NameSearchType, SuggestionSelection } from "../../../../../libs/twine-libraries/src/lib/common/autoComplete/SearchProviders"
import { ProjectDto } from "./dto/Project"
import { ProjectArchitectDto } from "./dto/ProjectArchitect"
import { ProjectClientDto } from "./dto/ProjectClient"
import { LocalizationManager } from "../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"
import { DateTimeFormats } from "../../../../../libs/twine-libraries/src/lib/common/localization/DateTimeFormats"
import { NomenclatureManager, NomenclatureItems } from "../../common/localization/NomenclatureManager"
import { LocaleFormats } from "./spreadsheet/data/Region"
import { ProjectTypeDto } from "./dto/ProjectType"

@Component({
    selector: 'wizard-step3',
    templateUrl: './WizardStep3Component.html',
    styleUrls: [
        "./WizardStep3Component.css"
    ]
})
export class WizardStep3Component {
    @Input() projectLogic: ProjectCreationLogic;

    constructor(
        private readonly projectClient: ProjectServiceClient,
        private readonly architectClient: ProjectArchitectServiceClient,
        private readonly clientClient: ProjectClientServiceClient,
        public readonly dateTimeFormats: DateTimeFormats,
        readonly nomenclatureManager: NomenclatureManager) {
    }

    // Shortcuts
    consts = projectComponentConsts;

    onChangeProjectType(selected: ProjectTypeDto) {
        this.projectLogic.type = Object.throwIfUndefined(selected.id);
        this.save('type');
    }

    onLocation(selected: SuggestionSelection) {
        if (selected.sender === this.projectLogic.consts.autoCompleteIds.location) {
            const value = selected.suggestion.getValue();
            if (value && value.length > 0) {
                this.projectLogic.locationLogic.value = value;
                this.save(this.projectLogic.consts.autoCompleteIds.location);
            }
        }
    }

    // Architect is selected from drop down
    onArchitect(selected: SuggestionSelection) {
        this.projectLogic.architect = (selected.suggestion as NameSearchType<ProjectArchitectDto>).getValue();
        this.projectLogic.architectLogic.value = Object.throwIfUndefined(this.projectLogic.architect.name);
        this.save(this.projectLogic.consts.autoCompleteIds.architect);
    }

    onClientName(selected: SuggestionSelection) {
        this.projectLogic.client = (selected.suggestion as NameSearchType<ProjectClientDto>).getValue();
        this.projectLogic.clientNameLogic.value = Object.throwIfUndefined(this.projectLogic.client.name);
        this.save(this.projectLogic.consts.autoCompleteIds.clientName);

        if (this.projectLogic.client.address)
            this.projectLogic.clientAddressLogic.value = Object.throwIfUndefined(this.projectLogic.client.address);
    }

    onClientAddress(selected: SuggestionSelection) {
        // Make sure client is valid
        if (selected.sender === this.projectLogic.consts.autoCompleteIds.clientAddress && this.projectLogic.client) {
            const address = selected.suggestion.getValue();
            this.projectLogic.clientAddressLogic.value = address;
        }
    }

    onSuggestionEntered(id) {
        // id must match those in template
        switch (id) {
            case this.projectLogic.consts.autoCompleteIds.location:
                if (this.projectLogic.locationLogic.hasValue) {
                    this.updateLocation(this.projectLogic.locationLogic.value);
                }
                break;
            case this.projectLogic.consts.autoCompleteIds.architect:
                if (this.projectLogic.architectLogic.hasValue)
                    this.addUpdateArchitect(this.projectLogic.architectLogic.value);
                break;
            case this.projectLogic.consts.autoCompleteIds.clientName:
                if (this.projectLogic.clientNameLogic.hasValue)
                    this.addUpdateClient(this.projectLogic.clientNameLogic.value);
                break;
            case this.projectLogic.consts.autoCompleteIds.clientAddress:
                // Make sure client is valid
                if (this.projectLogic.clientAddressLogic.hasValue && this.projectLogic.client)
                    this.updateClientAddress(this.projectLogic.clientAddressLogic.value);
                break;
        }
    }

    get nomenclatureAssetTypeProject(): string {
        return this.nomenclatureManager.get(NomenclatureItems.AssetTypeProject);
    }

    onStartDate() {
        this.save('startDate');
    }

    onDuration() {
        this.save('duration');
    }

    save(key: string) {
        let values: ProjectDto = {};

        switch (key) {
            case 'code':
                values.code = this.projectLogic.code.value;
                break;
            case 'type':
                values.projectTypeId = this.projectLogic.type;
                break;
            case 'startDate':
                values.startDate = this.projectLogic.startDate;
                break;
            case 'duration':
                values.duration = this.projectLogic.durationLogic.integerValue;
                break;
            case this.projectLogic.consts.autoCompleteIds.architect:
                values.architectId = this.projectLogic.architect.id;
                break;
            case this.projectLogic.consts.autoCompleteIds.location:
                values.location = this.projectLogic.locationLogic.value;
                break;
            case this.projectLogic.consts.autoCompleteIds.clientName:
                values.clientId = this.projectLogic.client.id;
                break;
            case 'size':
                values.size = LocaleFormats.parseFloat(this.projectLogic.size.value);
                break;
            case 'unit':
                values.unit = this.projectLogic.unit.value;
                break;
        }

        this.updateProject(values);
    }

    onApply() {
        this.updateLocation(this.projectLogic.locationLogic.value);
        this.addUpdateArchitect(this.projectLogic.architectLogic.value);
        //this.updateClientAddress(this.projectLogic.clientAddressLogic.value);
        let values: ProjectDto = {};
        if (this.projectLogic.size.hasValue)
            values.size = LocaleFormats.parseFloat(this.projectLogic.size.value);

        if (this.projectLogic.unit.hasValue)
            values.unit = this.projectLogic.unit.value;

        if (this.projectLogic.durationLogic.hasValue)
            values.duration = this.projectLogic.durationLogic.integerValue;

        if (true) // TODO: is there a check we might apply here?
            values.startDate = this.projectLogic.startDate;

        if (this.projectLogic.type <= 0)
            values.projectTypeId = 0;
        else
            values.projectTypeId = this.projectLogic.type;

        if (this.projectLogic.code.hasValue)
            values.code = this.projectLogic.code.value;

        this.updateProject(values);
    }

    // Helpers
    // Backend has problem updating whole project, so partial update for now
    private updateProject(values: object) {
        // project must be valid
        this.projectClient.update(Object.throwIfUndefined(this.projectLogic.project.id), values).subscribe(
            () => { },
            error => this.projectClient.logError(`Error updating project ${this.projectLogic.project.id}`, error)
        );
    }
    /*
    private updateDuration() {
        if (!this.projectLogic.project)
            return;

        this.projectLogic.project.duration = this.projectLogic.durationLogic.integerValue;
        this.updateProject({ duration: this.projectLogic.project.duration });
    }
    */
    private updateLocation(value: string) {
        if (value === null || value === undefined)
            value = "";

        if (this.projectLogic.project) {
            this.projectLogic.project.location = value;
            this.updateProject({ location: value });
        }
    }

    private addUpdateArchitect(name: string) {
        const nameof = <T>(name: keyof T) => name;
        const create = WizardHelper.prepareAddUpdate(this.projectLogic, name, nameof<ProjectCreationLogic>("architect"), this.projectLogic.architectSearchProvider);

        if (name === null || name === undefined)
            name = "";

        // TODO: Feedback
        if (create === WizardHelper.Create) {
            // Add new architect
            this.projectLogic.architect = new ProjectArchitectDto();
            this.projectLogic.architect.name = name;

            this.architectClient.add(this.projectLogic.architect).subscribe(
                data => {
                    this.projectLogic.architect = data as ProjectArchitectDto;
                    this.projectLogic.architectSearchProvider.addItem(this.projectLogic.architect);
                    this.projectLogic.architectSearchProvider.reloadSuggestions();
                },
                error => this.architectClient.logError(`Error adding architect: ${name}`, error));
        } else if (create === WizardHelper.Update) {
            // Update name of existing architect
            this.architectClient.update(Object.throwIfUndefined(this.projectLogic.architect.id), this.projectLogic.architect).subscribe(
                () => this.projectLogic.architectSearchProvider.reloadSuggestions(),
                error => this.architectClient.logError(`Error updating name for architect: ${this.projectLogic.architect.id}`, error));
        }
    }

    private addUpdateClient(name: string) {
        const nameof = <T>(name: keyof T) => name;
        const create = WizardHelper.prepareAddUpdate(this.projectLogic, name, nameof<ProjectCreationLogic>("client"), this.projectLogic.clientSearchProvider);

        if (name === null || name === undefined)
            name = "";

        // TODO: Feedback
        if (create === WizardHelper.Create) {
            // Add new client
            this.projectLogic.client = new ProjectClientDto();
            this.projectLogic.client.name = name;

            this.clientClient.add(this.projectLogic.client).subscribe(
                data => {
                    this.projectLogic.client = data as ProjectClientDto;
                    this.projectLogic.clientSearchProvider.addItem(this.projectLogic.client);
                    this.projectLogic.clientSearchProvider.reloadSuggestions();
                },
                error => this.clientClient.logError(`Error adding customer's client: ${name}`, error));
        } else if (create === WizardHelper.Update) {
            // Update name of existing architect
            this.clientClient.update(Object.throwIfUndefined(this.projectLogic.client.id), this.projectLogic.client).subscribe(
                () => this.projectLogic.clientSearchProvider.reloadSuggestions(),
                error => this.clientClient.logError(`Error updating name for customer's client: ${this.projectLogic.client.id}`, error));
        }
    }

    private updateClientAddress(address: string) {
        if (address === null || address === undefined)
            address = "";

        if (this.projectLogic.client) {
            this.projectLogic.client.address = address;
            this.clientClient.update(Object.throwIfUndefined(this.projectLogic.client.id), this.projectLogic.client)
                .subscribe(
                    () => {},
                    error => this.clientClient.logError(
                        `Error updating address for client '${this.projectLogic.client.name}'`,
                        error));
        } else {
            let messageId = "WizardStep3_ClientBeforeAddress";
            let message = LocalizationManager.getElementText(messageId);

            alert(message);
        }

    }
}
