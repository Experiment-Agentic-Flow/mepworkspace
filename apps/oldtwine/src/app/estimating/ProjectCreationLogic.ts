import { FileHelper } from "../../common/utilities/FileHelper"
import { ProjectDto } from "./dto/Project"
import { ProjectTypeDto } from "./dto/ProjectType"
import { ProjectArchitectDto } from "./dto/ProjectArchitect"
import { ProjectClientDto } from "./dto/ProjectClient"
import { UserDto } from "../../common/dto/User"
import { TextInputLogic, TextInputLogicMode } from "../../common/components/TextInputLogic"
import { NameSearchProvider, PlaceSearchProvider } from "../../common/components/autoComplete/SearchProviders"
import { SearchPersonLogic } from "./SearchPersonLogic"
import { ErrorStringFromTemplate } from "../../common/localization/ErrorStringFromTemplate"
import { LocaleFormats } from "estimating/spreadsheet/data/Region"
import { NomenclatureManager, NomenclatureItems } from "../../common/localization/NomenclatureManager"

export const projectComponentConsts = {

    // these are element ids in the HTML that we reference for autocomplete
    autoCompleteIds: {
        location: "location",
        architect: "architect",
        clientName: "clientName",
        clientAddress: "clientAddress"
    },

    maxLengths: {
        projectSize: 15,
        projectCode: 65,
        projectUnit: 65,
        projectName: 150,
        location: 256,
        clientName: 256,
        clientAddress: 256,
        architect: 256,
    },
    minLengths: {
        clientName: 3,
        architect: 3
    }

}

// Project creation logic separated from UI for unit test
// TODO: Extends from CreationLogic
export class ProjectCreationLogic {
    public name: TextInputLogic;
    public code: TextInputLogic;
    public locationLogic: TextInputLogic;
    public architectLogic: TextInputLogic;
    public clientNameLogic: TextInputLogic;
    public clientAddressLogic: TextInputLogic;
    public size: TextInputLogic;
    public unit: TextInputLogic;
    public durationLogic: TextInputLogic;
    public nomenclatureManager: NomenclatureManager;

    constructor() {
        let duration = 12;
        this.durationLogic = new TextInputLogic(TextInputLogicMode.Integer);
        this.durationLogic.value = duration.toString();

        this.name = new TextInputLogic();
        this.code = new TextInputLogic();
        this.locationLogic = new TextInputLogic();
        this.architectLogic = new TextInputLogic();
        this.clientNameLogic = new TextInputLogic();
        this.clientAddressLogic = new TextInputLogic();
        this.size = new TextInputLogic();
        this.unit = new TextInputLogic();

        this.name.validatorKey = () => this.validateNameKey();
        this.name.validatorBlur = () => this.validateNameBlur();
        this.code.validatorKey = () => this.validateCodeKey();

        this.locationLogic.validatorKey = () => this.validateLocationKey();
        this.architectLogic.validatorKey = () => this.validateArchitectKey();
        this.architectLogic.validatorBlur = () => this.validateArchitectBlur();
        this.clientNameLogic.validatorKey = () => this.validateClientNameKey();
        this.clientNameLogic.validatorBlur = () => this.validateClientNameBlur();
        this.clientAddressLogic.validatorKey = () => this.validateClientAddressKey();
        this.size.validatorKey = () => this.validateProjectSizeKey();
        this.unit.validatorKey = () => this.validateProjectUnitKey();
    }

    // For editing project only
    projectRole: string;
    project: ProjectDto;
    myProject: ProjectDto;

    get canEditName() { return this.project && !this.project.isPersonal && this.projectRole && this.projectRole === 'ADMIN'; }

    setProject(value: ProjectDto, role: string) {
        this.projectRole = role;
        this.project = value;

        this.name.setValueDirect(Object.throwIfUndefined(value.name));

        // TODO: Image if needed

        // Combo box defaults selectedValue to -1
        this.type = -1;
        if (value.projectTypeId) {
            this.type = value.projectTypeId;
        }

        if (value.code != undefined) {
            this.code.setInitialValue(value.code);
        }

        if (value.location)
            this.locationLogic.setInitialValue(value.location);

        if (value.architect) {
            this.architect = value.architect;
            if (value.architect.name)
                this.architectLogic.setInitialValue(value.architect.name);
        }

        if (value.startDate)
            this.startDate = value.startDate;

        if (value.duration) {
            this.durationLogic.setInitialValue(value.duration.toString());
        }

        if (value.client) {
            this.client = value.client;
            if (value.client.name)
                this.clientNameLogic.setInitialValue(value.client.name);
            if (value.client.address)
                this.clientAddressLogic.setValueDirect(value.client.address);
        }

        if (value.size) {
            this.size.setValueDirect(value.size.toString());
            // This fails validator
            //this.size.setValueDirect(LocaleFormats.getFormattedNumberText(value.size, "N"));
        }
        if (value.unit)
            this.unit.setValueDirect(value.unit);
    }

    // Creation steps from 1 to 3
    step = 1;

    get currentStepIsLast(): boolean {
        return this.step === 3;
    }

    get currentStepIsFirst(): boolean {
        return this.step === 1;
    }

    get nomenclatureAssetTypeProject(): string {
        if (this.nomenclatureManager)
            return this.nomenclatureManager.get(NomenclatureItems.AssetTypeProject);

        // fallback for testing
        return "Project";
    }


    // Step 1 stuff
    // Project name
    get toolTipProjectName() { return this.name.hasValue ? this.name.value : ""; }

    validateNameKey(): boolean {
        if (this.name.hasValue) {
            if (this.name.value.length > this.consts.maxLengths.projectName) {
                this.name.errorCode = "FieldDataError_FieldMustBeFewerChars";
                this.name.errorArgs = { maxLength: this.consts.maxLengths.projectName };
                return false;
            }

            const res = this.name.value.isAlphaNumericSpecials();
            if (!res) {
                this.name.errorCode = "FieldDataError_FieldMustBeSpecial";
                return false;
            }
        }
        this.name.errorCode = "";
        return true;
    }

    validateNameBlur(): boolean {

        let nameMatchesMyWorkspace = this.myProject != undefined && this.myProject.name != undefined && this.name.value && this.myProject.name.toLowerCase() === this.name.value.trim().toLowerCase();
        if (!nameMatchesMyWorkspace)
            this.name.errorCode = "";
        else {
            this.name.errorCode = "FieldDataError_NameAlreadyExists";
            this.name.errorArgs = { assetType: this.nomenclatureAssetTypeProject };
        }

        /* Product management has decided that project names no longer need to be unique
        if (this.projects && this.name.dirty && !this.name.hasError) {
            // Potential bug here since a user may not see all of another's project
            // TODO: Revisit the issue
            let nameInUse = this.projects.any(p => p.name === this.name.value);
            if (!nameInUse)
                this.name.errorCode = "";
            else {
                this.name.errorCode = "FieldDataError_NameAlreadyExists";
                this.name.errorArgs = { assetType: this.nomenclatureAssetTypeProject };
            }
        }
        */

        if (!this.name.hasValue || this.name.value.trim() == "") {
            this.name.errorCode = "FieldDataError_FieldIsRequired";
            return false;
        }

        if (this.name.hasError)
            return false;

        return true;
    }

    // Image file for project thumbnail/image
    file: any;

    setFile(event) {
        const files = event.target.files;
        if (!files || files.length < 1) {
            this.file = null;
            return;
        }

        const file = files[0];
        if (FileHelper.isImageFile(file.name))
            this.file = file;
    }

    accept = FileHelper.acceptImageExts;

    // Project code
    get codeTitle() { return this.code.hasValue ? this.code.value : ""; }

    validateCodeKey(): boolean {
        return this.validateAlphanumericWithSpaceKey(this.code, this.consts.maxLengths.projectCode);
    }

    // Project type ID
    type: number;
    types: ProjectTypeDto[];
    // Experiment only
    useBsCombo = false;

    // A company's active projects for checking duplicate name
    // public for testing; or use project names instead
    //projects: ProjectDto[];

    // Step 2 stuff
    readonly searchPersonLogic = new SearchPersonLogic();
    // TODO: Remove when PM is sure it's no longer needed
    // Invite all company users or not
    readonly inviteAll = false;

    protected members: UserDto[];
    // Array of {roleId, isEmail, email} constructed from UI before post
    protected inviteMembers = "";

    // Step 3 stuff
    get locationTitle() { return this.locationLogic.hasValue ? this.locationLogic.value : ""; }

    validateLocationKey(): boolean {
        return WizardHelper.validateAddressNameKey(this.locationLogic, this.consts.maxLengths.location);
    }

    private validateNumericKey(logic: TextInputLogic): boolean {
        if (!logic.hasValue) {
            // Clear error for optional input
            logic.errorCode = "";
            return true;
        }

        // largest useful max integer is approx 9E^16, so we will go with 15 here
        let maxLength = 15;

        if (logic.value.length > maxLength) {
            logic.errorCode = "FieldDataError_FieldMustBeFewerChars";
            logic.errorArgs = { maxLength: maxLength };
            return false;
        }

        const res = logic.value.isInt();
        logic.errorCode = res ? "" : "FieldDataError_FieldMustBeNumeric";
        return res;
    }

    private validateUnitKey(logic: TextInputLogic, maxLength: number/*, filedName:string*/): boolean {
        if (!logic.hasValue) {
            // Clear error for optional input
            logic.errorCode = "";
            return true;
        }

        if (logic.value.length > maxLength) {
            logic.errorCode = "FieldDataError_FieldMustBeFewerChars";
            logic.errorArgs = { maxLength: maxLength };
            return false;
        }

        const res = logic.value.match(/^[a-zA-Z0-9 \.\/\^\$#%&\(\)\[\]@]*$/i) !== null;
        logic.errorCode = res ? "" : "FieldDataError_CharNotAllowed_Unit";
        return res;
    }

    // Also used for client address
    locationSearchProvider = new PlaceSearchProvider();

    architect: ProjectArchitectDto;
    architectSearchProvider = new NameSearchProvider<ProjectArchitectDto>();

    validateArchitectKey(): boolean {
        return WizardHelper.validateAddressNameKey(this.architectLogic, this.consts.maxLengths.architect);
    }

    validateArchitectBlur(): boolean {
        return WizardHelper.validateMinLength(this.architectLogic, this.consts.minLengths.architect);
    }

    tooltipArchitectCombo(noItemsMessage: string): string {
        if (!this.architectSearchProvider.hasItems)
            return noItemsMessage;
        else if (this.architectLogic.hasValue)
            return this.architectLogic.value;
        else
            return "";
    }

    startDate = new Date(Date.now());

    client: ProjectClientDto;
    clientSearchProvider = new NameSearchProvider<ProjectClientDto>();

    validateClientNameKey(): boolean {
        return WizardHelper.validateAddressNameKey(this.clientNameLogic, this.consts.maxLengths.clientName);
    }

    validateClientNameBlur(): boolean {
        return WizardHelper.validateMinLength(this.clientNameLogic, this.consts.minLengths.clientName);
    }

    tooltipClientCombo(noItemsMessage: string): string {
        if (!this.clientSearchProvider.hasItems)
            return noItemsMessage;
        else if (this.clientNameLogic.hasValue)
            return this.clientNameLogic.value;
        else
            return "";
    }

    get tooltipAddress() { return this.clientAddressLogic.hasValue ? this.clientAddressLogic.value : ""; }

    validateClientAddressKey(): boolean {
        return WizardHelper.validateAddressNameKey(this.clientAddressLogic, this.consts.maxLengths.clientAddress);
    }

    get sizeTitle() { return this.size.hasValue ? this.size.value : ""; }

    validateProjectSizeKey(): boolean {
        return this.validateNumericKey(this.size);
    }

    validateProjectUnitKey(): boolean {
        return this.validateUnitKey(this.unit, this.consts.maxLengths.projectUnit);
    }

    private validateAlphanumericWithSpaceKey(logic: TextInputLogic, maxLength: number): boolean {
        if (!logic.hasValue) {
            logic.errorCode = "";
            return true;
        }

        if (logic.value.length > maxLength) {
            logic.errorCode = "FieldDataError_FieldMustBeFewerChars";
            logic.errorArgs = { maxLength: maxLength };
            return false;
        }

        if (!logic.value.isAlphaNumericWithSpace()) {
            logic.errorCode = "FieldDataError_FieldMustBeAlphaNumeric";
            return false;
        }

        logic.errorCode = "";
        return true;
    }

    public getInnerHtmlById(id: string): string {
        let innerHtml = "???";
        let element = document.getElementById(id);
        if (element)
            innerHtml = element.innerHTML;

        return innerHtml;
    }

    // Shortcuts
    consts = projectComponentConsts;

    get nextDisabled() {
        switch (this.step) {
            case 1:
                return !this.name.hasValue || this.name.hasError || this.code.hasError;
            case 2:
                return this.step2Disabled;
            default:
                return this.step3Disabled;
        }
    }

    get previousDisabled() {
        if (this.step === 2)
            return this.step2Disabled;
        else if (this.step === 3)
            return this.step3Disabled;
        return false;
    }

    private get step2Disabled() {
        return this.members === undefined || this.searchPersonLogic.hasError;
    }

    private get step3Disabled() {
        return this.locationLogic.hasError || this.architectLogic.hasError || this.clientNameLogic.hasError || this.clientAddressLogic.hasError
            || this.size.hasError;
    }

    previous() {
        --this.step;
    }

    next() {
        if (this.step < 3)
            ++this.step;
    }

    addOptionalList(objList: any, option: any) {
        const res: any = [];
        res.push(option);
        objList.forEach(function (value) {
            res.push(value);
        });
        return res;
    }
}

export class WizardHelper {
    static readonly None = 0;
    static readonly Update = 1;
    static readonly Create = 2;

    static prepareAddUpdate(self: object, name: string, propName: string, searchProvider: any) {
        let create = WizardHelper.None;

        if (self.hasOwnProperty(propName) && searchProvider.suggestions.length > 0) {
            // Compare names
            if (name !== self[propName]["name"]) {
                // Update
                create = WizardHelper.Update;
                self[propName]["name"] = name;
            }
        } else {
            const item = searchProvider.findItem(name);
            if (item) {
                this[propName] = item.getValue();
                if (name !== self[propName]["name"]) {
                    create = WizardHelper.Update;
                    self[propName]["name"] = name;
                }
            } else {
                create = WizardHelper.Create;
            }
        }
        return create;
    }

    static validateAddressNameKey(input: TextInputLogic, maxLength: number): boolean {
        if (input.hasValue) {
            if (!input.value.isAlphaNumericSpecials1()) {
                input.errorCode = "FieldDataError_FieldMustBeSpecial1";
                return false;
            }

            // Is input blank?
            const cut = input.value.trim();
            if (cut.length === 0) {
                input.errorCode = "FieldDataError_BlankFieldNotAllowed";
                return false;
            }

            if (input.value.length > maxLength) {
                input.errorCode = "FieldDataError_FieldMustBeFewerChars";
                input.errorArgs = { maxLength: maxLength }
                return false;
            }
        }

        input.errorCode = "";
        return true;
    }

    static validateMinLength(logic: TextInputLogic, minLength: number): boolean {
        // Allow empty input for optional ones
        if ((logic.hasValue && logic.value.length < minLength)) {
            logic.errorCode = "FieldDataError_FieldMustBeMoreChars";
            logic.errorArgs = { minLength: minLength }
            return false;
        }
        logic.errorCode = "";
        return true;
    }
}
