import { Component, ViewChild, ElementRef, Inject } from "@angular/core";
import _ from "lodash";
import { forkJoin } from "rxjs";
import { map } from "rxjs/operators";
import { Location } from "@angular/common";
import { FileHelper } from "../common/utilities/FileHelper";
import { LocalizationManager } from "../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager";
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";
import { SnackbarService } from "../../../../libs/twine-libraries/src/lib/common/snackbar/SnackbarService";
import { SnackbarEntry, SnackbarEntryMessageType, SnackbarEntryActionType } from "../../../../libs/twine-libraries/src/lib/common/snackbar/SnackbarEntry";
import { TextInputLogic } from "../common/components/TextInputLogic";
import { UserServiceClient } from "../common/serviceClients/UserServiceClient";
import { DivisionServiceClient } from "../common/serviceClients/DivisionServiceClient";
import { UserDto } from "../common/dto/User";
import { DivisionDto } from "../common/dto/Division";
import { UserSystems } from "../common/utilities/UserSystems";
import { Division } from "./Division";
import { CompanyDto } from "../common/dto/Company";
import { CompanyServiceClient } from "./serviceClients/CompanyServiceClient";
import { Key } from "wijmo/wijmo";
import { DropdownItem } from "../common/components/BaseDropdown";
import { LegacyTwineConfig, LegacyTwineConfigService } from "../legacyTwineConfig";

// Company component

@Component({
    selector: "admin-company",
    templateUrl: "./AdminCompanyComponent.html",
    styleUrls: [
        //"./TextInputComponent.css",
        "./AdminCompanyComponent.css"
    ]
})
export class AdminCompanyComponent {

    @ViewChild('logoFileInput', { read: ElementRef, static: true })
    logoFileInput: ElementRef;

    // Also used as snackbar id
    static readonly constRouter = "companysettings";
    private readonly _reader = new FileReader();

    acceptedLogoExtensions = FileHelper.acceptImageExts;

    // Company image file
    imgSrc: string | undefined;
    company: TextInputLogic;
    loadingData = false;

    //name: TextInputLogic;
    //region: TextInputLogic;
    //email: TextInputLogic;
    //city: TextInputLogic;

    twineAdmins: UserDto[] = [];
    account: CompanyDto;
    divisions: Division[];
    public setFocusOnId: string;

    constructor(
        // TODO: Rename using _ for private variables.
        private readonly _snackbarService: SnackbarService,
        private readonly _companyClient: CompanyServiceClient,
        private readonly _divisionClient: DivisionServiceClient,
        private readonly _location: Location,
        private readonly _userClient: UserServiceClient,
        private readonly _userSystems: UserSystems,
        @Inject(LegacyTwineConfigService) private readonly _legacyTwineConfig: LegacyTwineConfig
    ) {
        this.company = new TextInputLogic();
        // TODO: Validators
        this.company.validatorKey = () => this.validateNameKey();
        this.company.validatorBlur = () => this.validateNameBlur();
        this._reader.onloadend = () => this.imgSrc = this.getSourceFromReader();

    }

    ngOnInit() {
        let di = new DropdownItem(LocalizationManager.getElementText("Generic_Delete"));
        di.key = MoreKeys.Delete;
        this.moreMenuItems.push(di);

        di = new DropdownItem(LocalizationManager.getElementText("Generic_Duplicate"));
        di.key = MoreKeys.Duplicate;
        this.moreMenuItems.push(di);

        this.loadingData = true;
        forkJoin(
            this._companyClient.get(),
            // To avoid overhead, don't load division users here, UsersComponent will do
            // When removing a division, it needs to update users' division, and DivisionController will do it on DB side.
            this._divisionClient.get(),
            this._userClient.getAdministrators()
        ).subscribe(
            results => {
                this.initCompany(results[0] as CompanyDto);
                this.divisions = (results[1] as DivisionDto[]).map(d => new Division(d));
                this.twineAdmins.push(...(results[2] as UserDto[]));

                this.loadingData = false;
                console.log(
                    `Got account '${this.account.name}',
                    ${this.twineAdmins.length} admins,
                    ${this.divisions.length} divisions`);
            },
            error => {
                this.loadingData = false;
                this._userClient.logError("Error loading company data.", error);
            }
        );

    }

    ngAfterViewChecked() {
        if (this.setFocusOnId) {
            let id = this.setFocusOnId;
            this.setFocusOnId = "";
            let element = document.getElementById(id);
            if (element)
                element.focus();
        }
    }

    public consts = companyConsts;

    get showImage(): boolean {
        return !!this.imgSrc;
    }

    private initCompany(company: CompanyDto) {

        this.account = company;
        this.company.setInitialValue(Object.defaultIfUndefined<string>(this.account.name, ""));

        this._companyClient.getLogo().subscribe(
            data => this.imgSrc = data,
            error => this._companyClient.logError("Error getting company logo", error)
        );
    }

    createDivision(arg0: any): any {
        throw new Error("Method not implemented.");
    }

    avatar(id) {
        return `url(${this._legacyTwineConfig.legacyTwineURI}/tpaas/userprofile/${id}/avatar)`;
    }

    firstLetter(): string {
        return this._userSystems.firstLetter;
    }

    validateNameBlur(): boolean {
        if (!this.company.hasValue || this.company.value.trim() === "") {
            this.company.errorCode = "FieldDataError_FieldIsRequired";
            return false;
        }

        if (this.company.value.length < this.consts.minLengths.name) {
            this.company.errorCode = "FieldDataError_FieldMustBeMoreChars";
            this.company.errorArgs = { minLength: this.consts.minLengths.name };
            return false;
        }

        this.company.errorCode = "";
        return true;
    }

    validateNameKey(): boolean {
        // (ED - 121718) There doesn't seem to be any restriction on input for this field in ProfileX.
        //const res = this.company.value.isAlphaNumericSpecials();
        //if (!res) {
        //    //this.company.errorMessage = ErrorStringFromTemplate.get("FieldDataError_FieldMustBeSpecial");//this.nomenclature.errors.notAlphaNumericSpecials;
        //    this.company.errorCode = "FieldDataError_FieldMustBeSpecial";//this.nomenclature.errors.notAlphaNumericSpecials;
        //    return false;
        //}

        this.company.errorCode = "";
        return true;
    }


    addDivision1() {
        // TODO: Finish; disable button until divisions loaded and during add
        const division = new DivisionDto();
        division.name = "Chenai";
        division.locality = "Tidel park";
        division.region = "Chennai";
        division.email = "Chennai41@gmail.com";
        //this.divisions.push(division);
        this.createDivision(division);
    }

    // TODO: Delete division and clear its users' division id

    onCompanyNameChanged() {
        if (this.company.hasChanges && !this.company.hasError) {
            this._companyClient.update({ name: this.company.value}).subscribe(
                () => this.account.name = this.company.value,
                error => this._companyClient.logError("Error updating company name", error)
            );
        }
    }

    private get preview() {
        return document.getElementById("img") as HTMLImageElement;
    }

    private getSourceFromReader(): string {

        if (typeof (this._reader.result) === "string")
            return Object.throwIfUndefined<string>(this._reader.result);

        return "";
    }

    fileInputChanged(event: Event) {
        const input = (event.target as HTMLInputElement);
        if (!input)
            return;

        this.setFile(input.files);
        // Clear the selected file.
        input.value = "";
    }

    setFile(files: FileList | null | undefined) {

        if (!files || files.length < 1)
            return;

        const file = files[0];

        // NOTE: The image must be jpg or png.  It must be less than 4mb.  It must be greater than 320 * 240 pixels.
        // These are ProfileX restrictions.  Not sure there is much than we can pre-check here.
        // Errors returned should be informative, so handle them appropriately (snackbar?).

        if (FileHelper.isImageFile(file.name)) {
            const originalSource = this.imgSrc;
            this._reader.readAsDataURL(file);
            const formData = new FormData();
            formData.append("file", file, file.name);
            this._companyClient.setLogo(formData).subscribe(
                data => this.imgSrc = data,
                error => {
                    // TODO: Send error to snackbar?
                    this._companyClient.logError("Error updating company image", error);
                    // An error occurred while uploading, so revert to original image.
                    this.imgSrc = originalSource;
                }
            );
        }
    }

    onDragOver(event) {
        event.dataTransfer.dropEffect = "copy";
        event.preventDefault();
    }

    onDrop(event: DragEvent) {
        event.preventDefault();
        if (event.dataTransfer)
            this.setFile(event.dataTransfer.files);
    }

    fileBrowse() {
        // TODO: This isn't the safest way to execute a method on a native element.  Look into other options.
        this.logoFileInput.nativeElement.click();
    }

    onKeyFileBrowse(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.fileBrowse();
        }
    }

    // Snackbar stuff
    //private showSnackbar(messageId: string, messageArgs: string[], data: any) {
    //    this.snackbarService.show(AdminCompanyComponent.constRouter, SnackbarEntryMessageType.Success, LocalizationManager.getElementText(messageId, messageArgs), SnackbarEntryActionType.Undo, data => this.onSnackbar(data), data);
    //}

    private onSnackbar(entry: SnackbarEntry) {
        // TODO: Finish
    }

    divisionAdded(id: number) {
        this.showSnackbar("AdminCompanyComponent_DivisionAdded", [], SnackbarEntryActionType.None, undefined);
    }

    divisionUpdated(_division: Division) {
        for (var i = 0; i < this.divisions.length; i++) {
            if (_division.id === this.divisions[i].id) {
                this.divisions[i] = _division
                console.log(_division)
            }
        }
        this.showSnackbar("AdminCompanyComponent_DivisionUpdated", [], SnackbarEntryActionType.None, undefined);
    }

    get adding() {
        return this.divisions && this.divisions.any(r => r.isNewDivision);
    }

    addDivision() {
        if (!this.adding) {
            const division = new Division();
            this.divisions.push(division);
            this.scrollToBottom();
            this.setFocusOnId = "division-name-" + division.id;

        }
    }

    private scrollToBottom() {
        // Scroll to div's bottom
        const elem = document.getElementById("div-division-table") as HTMLElement;
        elem.scrollTop = elem.scrollHeight;
    }

    //createDivision( val :DivisionDto) {

    //   this.divisionClient.add(val).subscribe(data => {
    //           this.divisions.push(data);
    //      },
    //        error => {
    //            this.divisionClient.logError(" error occure in adding division", error);
    //       });

    //}

    //divisionAdded(val: any) {

    //}

    // For division row's more
    moreMenuItems: DropdownItem[] = [];

    moreClicked(key: string, division: Division) {
        switch (key) {
            case MoreKeys.Delete:
                this.deleteDivision(division);
                break;
            case MoreKeys.Duplicate:
                this.duplicateDivision(division);
                break;
        }
    }

    duplicateDivision(division: Division) {
        // Do nothing for new role (before name entered)
        if (division.isNewDivision)
            return;

        // prevent duplicating while a duplicate already in progress
        if (division.pendingDuplicate || division.pendingDelete) {
            console.log("skipped duplicating division: " + division.name);
            return;
        }

        console.log("begin duplicating division: " + division.name);
               this._divisionClient.duplicate(division.id)
            .pipe(map(value => new Division(value)))
            .subscribe(
            data => {
                const duplicate: Division = data;
                console.log("success duplicating: " + division.name);

                division.pendingDuplicate = false;
                this.divisions.push(duplicate);
                this.showSnackbar("AdminCompanyComponent_DivisionDuplicated", [division.name], SnackbarEntryActionType.Undo, { action: MoreKeys.Duplicate, divisionId: duplicate.id });
                this.scrollToBottom();
                //this.setFocusOnId = "division-name-" + duplicate.id;
            },
            error => {
                division.pendingDuplicate = false;
                this._divisionClient.logError(`Error duplicating division: ${division.name}`, error);
                this.showSnackbarError("AdminCompanyComponent_DivisionDuplicateFailed", [division.name], SnackbarEntryActionType.Retry, (data) => this.duplicateDivision(data), division);
            }
        );
    }

    private deleteDivision(division: Division) {
        // prevent deleting while a delete already in progress
        if (division.pendingDelete) {
            console.log("skipped deleting division: " + division.name);
            return;
        }

        if (division.isNewDivision) {
            division.pendingDelete = true;
            this.divisionDeleted(division);
            return;
        }

        const id = Object.throwIfUndefined(division.id);
        division.pendingDelete = true;
        for (var i = 0; i < this.divisions.length; i++) {
            if (id === this.divisions[i].id) {
                division = this.divisions[i]
                console.log(division)
                this._divisionClient.delete(id).subscribe(
                    () => this.divisionDeleted(division),

                    error => {
                        if (error.error && error.error.ErrorCode === DivisionDto.errors.cantDeleteWithUsers) {
                            if (confirm(error.error.ErrorMessage))
                                this.forceDeleteDivision(division);
                        } else {
                            this._divisionClient.logError(`Error deleting division: ${division.name}`, error);
                            this.showSnackbarError("AdminCompanyComponent_DivisionDeleteFailed", [division.name], SnackbarEntryActionType.None);
                        }
                    }
                );
            }
        }

    }

    private forceDeleteDivision(division: Division) {
        this._divisionClient.forcedDelete(division.id).subscribe(
            () => this.divisionDeleted(division),
            error => this._divisionClient.logError(`Error deleting division: ${division.name}`, error)
        );
    }

    private divisionDeleted(division: Division) {
        // Can't undo delete since its users are moved
        console.log("success deleting division: " + division.name);
        division.pendingDelete = false;
        this.divisions.remove(division);
        if (!division.isNewDivision) {
            this.showSnackbar("AdminCompanyComponent_DivisionDeleted",
                [division.name],
                SnackbarEntryActionType.Undo,
                { action: MoreKeys.Delete, division: division });
        }
        this.scrollToBottom();
    }

    showSnackbar(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, data: any) {
        this._snackbarService.show(AdminCompanyComponent.constRouter, SnackbarEntryMessageType.Success, LocalizationManager.getElementText(messageId, messageArgs), actionType, data => this.onSnackbarUndo(data), data);
    }

    showSnackbarError(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, action: (((data) => void) | undefined) = undefined, data: any = undefined) {
        this._snackbarService.show(AdminCompanyComponent.constRouter, SnackbarEntryMessageType.Error, LocalizationManager.getElementText(messageId, messageArgs), actionType, data => { if (action) action(data); }, data);
    }

    private onSnackbarUndo(data: any) {
        switch (data.action) {
            case MoreKeys.Delete:
                // Undoing delete, so we need to re-add the division.
                const division = (data.division as Division);
                division.id = 0;
                this._divisionClient.add(division.toDto()).subscribe(
                    data => {
                        // add back role
                        division.id = Object.throwIfUndefined(data.id);
                        this.divisions.push(division);

                        // and its permissions because API won't do it

                    },
                    error => {
                        this._divisionClient.logError(`Error restoring division ${division.name}`, error);
                    }
                );
                break;
            case MoreKeys.Duplicate:
                // Undoing duplicate, so must delete the duplicated divison.
                const dup = this.divisions.mustFind(d => d.id === data.divisionId);
                dup.pendingDelete = true;
                this._divisionClient.delete(dup.id).subscribe(
                    () => {
                        dup.pendingDelete = false;
                        this.divisions.remove(dup);
                    },
                    error => {
                        dup.pendingDelete = false;
                        this._divisionClient.logError(`Error undoing duplicate (i.e. deleting) role: ${dup.name}`, error)
                    }
                );
                break;
        }
    }

    private readonly _keyCantRemoveModal = "#cantRemoveModal";

}

export const companyConsts = {
    maxLengths: {
        name: 100
    },

    minLengths: {
        name: 3
    }
}
