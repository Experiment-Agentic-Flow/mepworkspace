import { Component, Input, Output, EventEmitter, SimpleChanges } from "@angular/core";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { LibraryDataDto } from "apps/twineui/src/app/dto/librarydata";
import { WbsTypeVM } from "apps/twineui/src/app/viewModel/wbstype";
import { CostCenterVM } from "apps/twineui/src/app/viewModel/costcenter";
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { DateTimeFormats } from "../../../common/localization/DateTimeFormats";
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { CostLibraryCreationComponentConsts, CostLibraryNameValidator } from "../create/create.component";
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { FocusHelper } from '../../../utils/focus-helper/focus-helper';
import { Key } from 'wijmo/wijmo';

/**
 * Settings panel for Cost Libraries.
 */
@Component({
    selector: "cost-library-settings",
    templateUrl: "./cost-library-settings.component.html",
    styleUrls: [
        "./cost-library-settings.component.css"
    ]
})
export class CostLibrarySettingsComponent {

    // Shortcut
    LocalizationManager = LocalizationManager;

    @Input() library: LibraryDataVM;
    @Output() libraryUpdated = new EventEmitter<LibraryDataDto>()

    consts = CostLibraryCreationComponentConsts;
    readonly name = new TextInputLogic();
    focusHelper = new FocusHelper();

    private idNameLibs: {[id: string]: string} = {}

    get wbsTypes(): WbsTypeVM[] {
        return this.library.wbsTypes;
    }

    get costCenters(): CostCenterVM[] {
        return this.library.costCenters;
    }

    get toolTipLibraryName() {
        return this.name.hasValue ? this.name.value : '';
    }

    constructor(public readonly dateTimeFormats: DateTimeFormats, private readonly service: CostLibraryService) {
        this.name.validatorKey = () => this.validateNameKey();
        this.name.validatorBlur = () => this.validateNameBlur();
        this.centerNameInput.validateKey = () => this.validateCenterNameKey();
    }

    ngOnInit() {
        this.service.get().subscribe(
            (data: any[]) => {
                for (let i = 0; i < data.length; i++){
                    this.idNameLibs[data[i].id] = data[i].name;
                }
            },
            error => console.log("Error getting cost libraries", error)
        );

        this.constRemove = LocalizationManager.getElementText("removeCenterModal-remove");
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes.library && changes.library.currentValue && changes.library.currentValue.name){
            this.name.setInitialValue(changes.library.currentValue.name);
        }
    }

    ngAfterViewChecked() {
        this.focusHelper.setFocusOnPendingId();
    }

    beginEdit() {
        this.name.focused = true;
        this.focusHelper.requestFocusOnId('name-');
    }

    onTabKeyEsc(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
          this.beginEdit();
        }
      }

    validateNameKey(): boolean {
        return CostLibraryNameValidator.validateNameKey(this.name);
    }

    validateNameBlur(): boolean {
        if (!CostLibraryNameValidator.validateNameBlur(this.name)) {
            return false;
        }        
        let nameInUse = false;
        if (this.idNameLibs && this.name.dirty) {
            for (let id in this.idNameLibs){
                if (id !== this.library.id && this.idNameLibs[id].toLowerCase() === this.name.value.toLowerCase()) {
                    nameInUse = true;
                    break;
                }
            }
            this.name.errorCode = nameInUse ? 'FieldDataError_CostLibraryAlreadyExists' : '';
        }
        return !nameInUse;
    }

    changeName() {
        if (this.name.hasChanges){
            const patch = new JsonPatch();
            patch.replace("/name", this.name.value.trim());

            this.service.update(this.library.id, patch).subscribe(
                (data: LibraryDataDto) => {
                    this.library.name = data.name;
                    this.idNameLibs[this.library.id] = data.name;
                    this.libraryUpdated.emit(data);
                },
                error => console.log("Error updating name", error)
            );
        }
    }

    toggleOnline(){
        const patch = new JsonPatch();
        patch.replace("/isOnline", !this.library.isOnline);

        const self = this;
        this.service.update(this.library.id, patch).subscribe(
            (data: LibraryDataDto) => {
                self.library.isOnline = data.isOnline;
                self.libraryUpdated.emit(data);
            },
            error => console.log("Error updating isOnline", error)
        );
    }

    // Multi-pricing
    togglePricing() {
        if (!this.library.enablePricing) {
            // Enable
            this.showPricingEnabledPopup();
        } else {
            // Disable
            if (this.library.costCenters.length > 0 && this.library.items.length > 0) {
                // TODO: Warn
                return;
            }

            this.updatePricing(false);
        }
    }

    private updatePricing(enable: boolean) {
        const patch = new JsonPatch();
        patch.replace("/enablePricing", enable);

        const self = this;
        this.service.update(this.library.id, patch).subscribe(
            (data: LibraryDataDto) => {
                self.library.enablePricing = data.enablePricing;
                // TODO: Needed?
                //self.libraryUpdated.emit(data);
            },
            error => console.log("Error updating enablePricing", error)
        );
    }

    // Input CC name for creating chip
    private showPricingEnabledPopup() {
        $(this._keyPricingEnabledModal).show();
    }

    private hidePricingEnabledPopup(fromCancel: boolean) {
        if (fromCancel) {
            // Turn off the on look
            const input = document.getElementById("togglePricingSwitch") as HTMLInputElement;
            if (input != undefined && input.checked) {
                input.checked = false;
            }
        }

        $(this._keyPricingEnabledModal).hide();
        this.centerNameInput.setInitialValue('');
        this.centerNameInput.errorCode = '';
    }

    private centerNameInput = new TextInputLogic();
    private _keyPricingEnabledModal: string = "#pricingEnabledModal";
    
    get toolTipCenterName() {
        return this.centerNameInput.hasValue ? this.centerNameInput.value : '';
    }

    validateCenterNameKey(): boolean {
        return CostLibraryNameValidator.validateNameKey(this.centerNameInput);
    }

    private get okButtonDisabled4Center() {
        return !this.centerNameInput.hasValue || this.centerNameInput.hasError;
    }

    private useCenterName() {
        console.log("TODO: Turn on pricing and add CC", this.centerNameInput.value);
        this.updatePricing(true);
        this.hidePricingEnabledPopup(false);
    }

    // CC chip removal
    private removeInput = "";
    private constRemove: string;
    private _keyRemoveCenterModal: string = "#removeCenterModal";
    private centerToRemove: CostCenterVM;

    private get okButtonDisabled4Remove() {
        return this.removeInput.trim() !== this.constRemove;
    }

    private onRemoveCostCenter(center: CostCenterVM) {
        this.centerToRemove = center;
        if (this.library.costCenters.length >= 2) {
            this.showRemoveCenterPopup();
            return;
        }
        console.log("TODO: Remove last CC " + center.name);
    }

    private showRemoveCenterPopup() {
        $(this._keyRemoveCenterModal).show();
    }

    private hideRemoveCenterPopup() {
        $(this._keyRemoveCenterModal).hide();
        this.removeInput = '';
    }

    private removeCostCenter() {
        console.log("TODO: Remove CC " + this.centerToRemove.name);
        this.hideRemoveCenterPopup();
    }
}
