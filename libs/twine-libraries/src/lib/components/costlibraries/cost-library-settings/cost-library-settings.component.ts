import { Component, Input, Output, EventEmitter, SimpleChanges, ViewChild } from "@angular/core";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { LibraryDataDto } from "apps/twineui/src/app/dto/librarydata";
import { WbsTypeVM } from "apps/twineui/src/app/viewModel/wbstype";
import { CostCenterVM } from "apps/twineui/src/app/viewModel/costcenter";
import { CostCenterDto } from "apps/twineui/src/app/dto/costcenter";
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { DateTimeFormats } from "../../../common/localization/DateTimeFormats";
import { TextInputLogic, TextInputValidator } from '../../../common/textinput/TextInputLogic';
import { CostLibraryCreationComponentConsts, CostLibraryNameValidator } from "../create/create.component";
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { FocusHelper } from '../../../utils/focus-helper/focus-helper';
import { Key } from 'wijmo/wijmo';
import { BaseModalData as BaseModalData } from "../../../common/modals/bs-base-modal"
import { BsSimpleModalComponent } from "../../../common/modals/bs-simple-modal.component"
import { BsConfirmModalComponent, ConfirmModalData } from "../../../common/modals/bs-confirm-modal.component"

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

    @ViewChild('confirmModal', { static: true }) confirmModal: BsConfirmModalComponent;
    @ViewChild('simpleModal', { static: true }) simpleModal: BsSimpleModalComponent;

    // Shortcut
    LocalizationManager = LocalizationManager;

    @Input() library: LibraryDataVM;
    @Output() libraryUpdated = new EventEmitter<{library: LibraryDataDto, fieldName: string, extra?: any}>();
    @Output() costCenterRemoved = new EventEmitter<string>();
    @Output() wbsTypeRemoved = new EventEmitter<string>();

    consts = CostLibraryCreationComponentConsts;
    readonly name = new TextInputLogic();
    focusHelper = new FocusHelper();

    get hasCostCenters() {
        return this.library && this.library.costCenters && this.library.costCenters.length > 0;
    }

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
        this.centerNameInput.validatorKey = () => this.validateCenterNameKey();
        this.centerNameInput.validatorBlur = () => this.validateCenterNameBlur();
        // TODO: Store sample lib in DB?
        this.idNameLibs[LibraryDataVM.sampleId] = "Sample Cost Library";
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

    onKeyUpEdit(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
          this.beginEdit();
        }
    }
    
    validateNameKey(): boolean {
        return CostLibraryNameValidator.validateKey(this.name);
    }

    validateNameBlur(): boolean {
        if (!TextInputValidator.validateRequired(this.name)) {
            return false;
        }

        // TODO: Revisit trimming in validateKey when adjusting validation order
        const value = this.name.value.trim();
        if (value.length > 0 && value.length < CostLibraryCreationComponentConsts.minLengths.costLibraryName) {
            this.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
            this.name.errorArgs = { minLength: CostLibraryCreationComponentConsts.minLengths.costLibraryName };
            return false;
        }

        let nameInUse = false;
        if (this.idNameLibs && this.name.dirty) {
            for (let id in this.idNameLibs){
                if (id !== this.library.id && this.idNameLibs[id].trim().toLowerCase() === value.toLowerCase()) {
                    nameInUse = true;
                    break;
                }
            }
            this.name.errorCode = nameInUse ? 'FieldDataError_CostLibraryAlreadyExists' : '';
        }

        if (!nameInUse) {
            // Set it back
            this.name.value = value;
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

    onKeyUpOnline(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.toggleOnline();
        }
    }

    onlineFocused: boolean = false;

    // Multi-pricing
    onKeyUpPricing(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.togglePricing();
        }
    }

    pricingFocused: boolean = false;

    togglePricing() {
        if (this.library.costCenters.length == 0) {
            // Enable
            this.showPricingEnabledPopup();
        } else {
            // Disable - User must remove all CC to achieve this
            if (this.library.costCenters.length > 0) {
                this.showCantDisableModal();
            }
        }
    }

    // Input CC name for creating chip
    private showPricingEnabledPopup() {
        this.confirmWhat = ModalOps.priceEnabled;

        const data = new ConfirmModalData();
        data.width = "460px";

        data.title = LocalizationManager.getElementText('priceEnabled_title');
        data.paragraphs = [LocalizationManager.getElementText('priceEnabled_para1'), LocalizationManager.getElementText('priceEnabled_para2')];

        this.centerNameInput.errorCode = '';
        data.inputLabel = LocalizationManager.getElementText('priceEnabled_label');
        data.inputLogic = this.centerNameInput;
        data.inputLength = this.consts.maxLengths.costLibraryName + 1;
  
        data.cancelText = LocalizationManager.getElementText('Generic_Cancel');
        data.okText = LocalizationManager.getElementText('Generic_OK');
        
        this.confirmModal.init(data);
        this.confirmModal.show();
    }

    private centerNameUsed(fromCancel: boolean) {
        if (fromCancel) {
            // Turn off the on look
            const input = document.getElementById("togglePricingSwitch") as HTMLInputElement;
            if (input != undefined && input.checked) {
                input.checked = false;
            }
        }

        this.centerNameInput.setInitialValue('');
        this.centerNameInput.errorCode = '';
    }

    private centerNameInput = new TextInputLogic();

    validateCenterNameKey() {
        if (!TextInputValidator.validateMaxLength(this.centerNameInput, CostCenterDto.constraints.name.maxLength)) {
            return false;
        }
        return TextInputValidator.clearErrorCode(this.centerNameInput);
    }

    validateCenterNameBlur(): boolean {
        if (!this.centerNameInput.hasChanges) {
            return true;
        }
        if (!TextInputValidator.validateRequired(this.centerNameInput)) {
            return false;
        }

        // TODO: Revisit trimming in validateKey when adjusting validation order
        const value = this.centerNameInput.value.trim();
        if (value.length > CostCenterDto.constraints.name.maxLength) {
            this.centerNameInput.errorCode = 'FieldDataError_ChipNameMaxLength';
            this.centerNameInput.errorArgs = { maxLength: CostCenterDto.constraints.name.maxLength };
            return false;
        }

        this.centerNameInput.value = value;
        return true;
    }

    private useCenterName() {
        this.libraryUpdated.emit({library: undefined, fieldName: "costCenters", extra: this.centerNameInput.value});
        this.centerNameUsed(false);
    }

    // Warning for disabling pricing
    private showCantDisableModal() {
        const data = new BaseModalData();
        data.modalClass = "modal-lg";
        data.width = "560px";

        data.title = LocalizationManager.getElementText('cantDisableModal_title');
        data.paragraphs = [
            LocalizationManager.getElementText('cantDisableModal_para1'), LocalizationManager.getElementText('cantDisableModal_para2')
        ];

        data.okText = LocalizationManager.getElementText('Generic_OK');

        this.simpleModal.init(data);
        this.simpleModal.show();
    }

    cantDisableWarned() {
        // Turn off the off look
        const input = document.getElementById("togglePricingSwitch") as HTMLInputElement;
        if (input != undefined && !input.checked) {
            input.checked = true;
        }
    }

    // CC chip removal
    private centerToRemove: CostCenterVM;

    private onRemoveCostCenter(center: CostCenterVM) {
        this.centerToRemove = center;
        if (this.library.costCenters.length >= 2) {
            this.showRemoveCenterPopup();
            return;
        }
        this.showRemoveLastCenterPopup();
    }

    private showRemoveCenterPopup() {
        this.confirmWhat = ModalOps.removeCenter;

        const data = new ConfirmModalData();
        data.modalClass = "modal-lg";
        data.width = "520px";

        data.title = LocalizationManager.getElementText('removeCenter_title');
        data.paragraphs = [LocalizationManager.getElementText('removeCenter_para1')];

        data.inputLabel = LocalizationManager.getElementText('removeCenter_label');
        data.confirmText = LocalizationManager.getElementText("removeCenter_remove").toLocaleLowerCase();
  
        data.cancelText = LocalizationManager.getElementText('Generic_Cancel');
        data.okText = LocalizationManager.getElementText('removeCenter_remove');
        
        this.confirmModal.init(data);
        this.confirmModal.show();
    }

    private showRemoveLastCenterPopup() {
        this.confirmWhat = ModalOps.removeCenter;

        const data = new ConfirmModalData();
        data.modalClass = "modal-lg";
        data.width = "620px";

        data.title = LocalizationManager.getElementText('removeLastCenter_title');
        data.paragraphs = [LocalizationManager.getElementText('removeLastCenter_para1')];

        data.inputLabel = LocalizationManager.getElementText('removeCenter_label');
        data.confirmText = LocalizationManager.getElementText("removeCenter_remove").toLocaleLowerCase();
  
        data.cancelText = LocalizationManager.getElementText('Generic_Cancel');
        data.okText = LocalizationManager.getElementText('Generic_OK');
        
        this.confirmModal.init(data);
        this.confirmModal.show();
    }

    private clearCenterToRemove() {
        this.centerToRemove = undefined;
    }

    private removeCostCenter() {
        this.costCenterRemoved.emit(this.centerToRemove.id);
        this.clearCenterToRemove();
    }

    // WBS chip removal
    private wbsTypeToRemove: WbsTypeVM;
    
    private onRemoveWbsType(type: WbsTypeVM) {
        this.wbsTypeToRemove = type;

        this.confirmWhat = ModalOps.removeWbs;

        const data = new ConfirmModalData();
        data.width = "400px";

        data.title = LocalizationManager.getElementText('removeWbs_title');
        data.paragraphs = [LocalizationManager.getElementText('removeWbs_para1')];

        data.inputLabel = LocalizationManager.getElementText('removeCenter_label');
        data.confirmText = LocalizationManager.getElementText("removeCenter_remove").toLocaleLowerCase();
  
        data.cancelText = LocalizationManager.getElementText('Generic_Cancel');
        data.okText = LocalizationManager.getElementText('removeCenter_remove');
        
        this.confirmModal.init(data);
        this.confirmModal.show();
    }

    private removeWbsType() {
        this.wbsTypeRemoved.emit(this.wbsTypeToRemove.id);
        this.clearWbsTypeToRemove();
    }

    private clearWbsTypeToRemove() {
        this.wbsTypeToRemove = undefined;
    }

    // Modal handlers
    private confirmWhat: ModalOps;

    confirmOk() {
        switch (this.confirmWhat) {
            case ModalOps.priceEnabled:
                this.useCenterName();
                break;
            case ModalOps.removeCenter:
                this.removeCostCenter();
                break;
            case ModalOps.removeWbs:
                this.removeWbsType();
                break;
        }

        this.confirmWhat = undefined;
    }

    confirmCancel() {
        switch (this.confirmWhat) {
            case ModalOps.priceEnabled:
                this.centerNameUsed(true);
                break;
            case ModalOps.removeCenter:
                this.clearCenterToRemove();
                break;
            case ModalOps.removeWbs:
                this.clearWbsTypeToRemove();
                break;
        }

        this.confirmWhat = undefined;
    }
}

enum ModalOps {
    priceEnabled = "priceEnabled",
    removeCenter = "removeCenter",
    removeWbs = "removeWbs"
}