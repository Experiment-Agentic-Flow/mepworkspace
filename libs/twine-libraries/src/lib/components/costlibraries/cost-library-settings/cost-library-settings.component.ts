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
    @Output() libraryUpdated = new EventEmitter<{library: LibraryDataDto, fieldName: string, extra?: any}>();
    @Output() costCenterRemoved = new EventEmitter<string>();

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

            const self = this;
            this.service.update(this.library.id, patch).subscribe(
                (data: LibraryDataDto) => {
                    self.idNameLibs[this.library.id] = data.name;
                    self.libraryUpdated.emit({library: data, fieldName: "name"});
                },
                error => console.log("Error updating name", error)
            );
        }
    }

    toggleOnline(){
        const patch = new JsonPatch();
        patch.replace("/isOnline", !this.library.isOnline);

        this.service.update(this.library.id, patch).subscribe(
            (data: LibraryDataDto) => {
                this.libraryUpdated.emit({library: data, fieldName: "isOnline"});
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
            // Disable - User must remove all CC to achieve this
            if (this.library.costCenters.length > 0) {
                this.showCantDisableModal();
            } else {
                const patch = new JsonPatch();
                patch.replace("/enablePricing", false);
        
                this.service.update(this.library.id, patch).subscribe(
                    (data: LibraryDataDto) => {
                        this.libraryUpdated.emit({library: data, fieldName: "enablePricing"});
                    },
                    error => console.log("Error updating enablePricing", error)
                );
            }
        }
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
        const patch = new JsonPatch();
        patch.replace("/enablePricing", true);

        this.service.update(this.library.id, patch).subscribe(
            (data: LibraryDataDto) => {
                this.libraryUpdated.emit({library: data, fieldName: "enablePricing", extra: this.centerNameInput.value});
                this.hidePricingEnabledPopup(false);
            },
            error => {
                console.log("Error updating enablePricing", error);
                this.hidePricingEnabledPopup(false);
            }
        );
    }

    // Warning for disabling pricing
    private _keyCantDisableModal: string = "#cantDisableModal";

    private showCantDisableModal() {
        $(this._keyCantDisableModal).show();
    }

    private hideCantDisableModal() {
        // Turn off the off look
        const input = document.getElementById("togglePricingSwitch") as HTMLInputElement;
        if (input != undefined && !input.checked) {
            input.checked = true;
        }

        $(this._keyCantDisableModal).hide();
    }

    // CC chip removal
    private removeInput = "";
    private centerToRemove: CostCenterVM;
    private _keyRemoveCenterModal: string = "#removeCenterModal";
    private constRemove: string;

    private get okButtonDisabled4Remove() {
        return this.removeInput.trim() !== this.constRemove.toLocaleLowerCase();
    }

    private onRemoveCostCenter(center: CostCenterVM) {
        this.centerToRemove = center;
        if (this.library.costCenters.length >= 2) {
            this.showRemoveCenterPopup();
            return;
        }
        this.removeCostCenter();
    }

    private showRemoveCenterPopup() {
        $(this._keyRemoveCenterModal).show();
    }

    private hideRemoveCenterPopup() {
        $(this._keyRemoveCenterModal).hide();
        this.removeInput = '';
        this.centerToRemove = undefined;
    }

    private removeCostCenter() {
        this.costCenterRemoved.emit(this.centerToRemove.id);
        this.hideRemoveCenterPopup();
    }
}
