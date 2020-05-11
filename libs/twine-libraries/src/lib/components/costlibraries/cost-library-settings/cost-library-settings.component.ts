import { Component, Input, Output, EventEmitter, SimpleChanges, ViewChild } from "@angular/core";
import { HttpErrorResponse } from "@angular/common/http";
import { LibraryData as LibraryDataVM } from "libs/twine-libraries/src/lib/models/viewmodel/librarydata";
import { LibraryDataDto } from "libs/twine-persist/src/lib/costlibraries/models/dto/librarydata";
import { WbsType as WbsTypeVM } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbstype";
import { CostCenter as CostCenterVM } from "libs/twine-libraries/src/lib/models/viewmodel/costcenter";
import { CostCenterDto } from "libs/twine-persist/src/lib/costcenters/models/dto/costcenter";
import { DateTimeFormats } from "../../../common/localization/DateTimeFormats";
import { TextInputLogic, TextInputValidator } from '../../../common/textinput/TextInputLogic';
import { CostLibraryCreationComponentConsts, CostLibraryNameValidator } from "../create/create.component";
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { CostCenterService } from 'libs/twine-persist/src/lib/costcenters/services/costcenter.service';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { FocusHelper } from '../../../utils/focus-helper/focus-helper';
import { Key } from '@grapecity/wijmo';
import { BaseModalData } from "../../../common/modals/bs-base-modal"
import { BsSimpleModalComponent } from "../../../common/modals/bs-simple-modal.component"
import { BsConfirmModalComponent, ConfirmModalData } from "../../../common/modals/bs-confirm-modal.component"
import { TranslocoService } from '@ngneat/transloco';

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

    @Input() library: LibraryDataVM;
    @Output() libraryUpdated = new EventEmitter<{ library: LibraryDataDto, fieldName: string, extra?: any }>();
    @Output() costCenterRemoved = new EventEmitter<string>();
    @Output() costCenterRenamed = new EventEmitter<CostCenterDto>();
    @Output() wbsTypeRemoved = new EventEmitter<string>();
    @Output() modalChanged = new EventEmitter<boolean>();

    consts = CostLibraryCreationComponentConsts;
    readonly name = new TextInputLogic();
    focusHelper = new FocusHelper();

    get hasCostCenters() {
        return this.library && this.library.costCenters && this.library.costCenters.length > 0;
    }

    private idNameLibs: { [id: string]: string } = {}

    get wbsTypes(): WbsTypeVM[] {
        return this.library.wbsTypes;
    }

    get costCenters(): CostCenterVM[] {
        return this.library.costCenters;
    }

    get toolTipLibraryName() {
        return this.name.hasValue ? this.name.value : '';
    }

    constructor(public readonly dateTimeFormats: DateTimeFormats, private readonly service: CostLibraryService, private costCenterService: CostCenterService,
        private translation: TranslocoService) {
        this.name.validatorKey = () => this.validateNameKey();
        this.name.validatorBlur = () => this.validateNameBlur();

        this.centerName.validatorKey = () => this.validateCenterNameKey(this.centerName);
        this.centerName.validatorBlur = () => this.validateCenterRenameBlur();
    }

    public myTl(key: string): string {
        return this.translation.translate('costLibrarySetting.' + key);
      }

    ngOnInit() {
        this.service.get().subscribe(
            (data: any[]) => {
                for (let i = 0; i < data.length; i++) {
                    this.idNameLibs[data[i].id] = data[i].name;
                }
            },
            error => console.log("Error getting cost libraries", error)
        );
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes.library && changes.library.currentValue && changes.library.currentValue.name) {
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
        if (!this.name.hasChanges) {
            return true;
        }
        if (!TextInputValidator.validateRequired(this.name)) {
            return false;
        }

        // TODO: Revisit trimming in validateKey when adjusting validation order
        const value = this.name.value.trim();
        // Set it back
        this.name.value = value;

        if (value.length > 0 && value.length < CostLibraryCreationComponentConsts.minLengths.costLibraryName) {
            this.name.errorCode = 'fieldMustBeMoreChars';
            this.name.errorArgs = { minLength: CostLibraryCreationComponentConsts.minLengths.costLibraryName };
            return false;
        }

        let nameInUse = false;
        if (this.idNameLibs && this.name.dirty) {
            for (let id in this.idNameLibs) {
                if (id !== this.library.id && this.idNameLibs[id].trim().toLowerCase() === value.toLowerCase()) {
                    nameInUse = true;
                    break;
                }
            }
            this.name.errorCode = nameInUse ? 'costLibraryAlreadyExists' : '';
        }

        return !nameInUse;
    }

    changeName() {
        if (this.name.hasChanges) {
            const patch = new JsonPatch();
            patch.replace("/name", this.name.value.trim());

            const self = this;
            this.service.update(this.library.id, patch).subscribe(
                (data: LibraryDataDto) => {
                    self.idNameLibs[this.library.id] = data.name;
                    self.libraryUpdated.emit({ library: data, fieldName: "name" });
                },
                error => console.log("Error updating name", error)
            );
        }
    }

    toggleOnline() {
        const patch = new JsonPatch();
        patch.replace("/isOnline", !this.library.isOnline);

        this.service.update(this.library.id, patch).subscribe(
            (data: LibraryDataDto) => {
                this.libraryUpdated.emit({ library: data, fieldName: "isOnline" });
            },
            error => console.log("Error updating isOnline", error)
        );
    }

    onKeyUpOnline(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.toggleOnline();
        }
    }

    // Multi-pricing
    onKeyUpPricing(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.togglePricing();
        }
    }

    togglePricing() {
        this.sendModalChanged(true);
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

        data.title = this.myTl('priceEnabled_title');
        data.paragraphs = [this.myTl('priceEnabled_para1'), this.myTl('priceEnabled_para2')];

        data.inputLabel = this.myTl('priceEnabled_label');
        data.validatorKey = (logic: any) => this.validateCenterNameKey(logic);
        data.validatorBlur = (logic: any) => this.validateCenterNameBlur(logic);
        data.inputLength = CostCenterDto.constraints.name.maxLength + 1;

        data.cancelText = this.translation.translate('cancel');
        data.okText = this.translation.translate('ok');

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
    }

    validateCenterNameKey(logic: any) {
        if (logic.value.length > CostCenterDto.constraints.name.maxLength) {
            logic.errorCode = 'fieldMustBeFewerChars';
            logic.errorArgs = { maxLength: CostCenterDto.constraints.name.maxLength };
            return false;
        }
        logic.errorCode = "";
        return true;
    }

    validateCenterNameBlur(logic: any): boolean {
        if (!logic.hasValue) {
            logic.errorCode = 'fieldIsRequired';
            return false;
        }

        logic.value = logic.value.trim();
        return true;
    }

    private useCenterName() {
        this.libraryUpdated.emit({ library: undefined, fieldName: "costCenters", extra: this.confirmModal.value });
        this.centerNameUsed(false);
    }

    // Warning for disabling pricing
    private showCantDisableModal() {
        const data = new BaseModalData();
        data.modalClass = "modal-lg";
        data.width = "560px";

        data.title = this.myTl('cantDisableModal_title');
        data.paragraphs = [
            this.myTl('cantDisableModal_para1'), this.myTl('cantDisableModal_para2')
        ];

        data.okText = this.translation.translate('ok');

        this.simpleModal.init(data);
        this.simpleModal.show();
    }

    cantDisableWarned() {
        // Turn off the off look
        const input = document.getElementById("togglePricingSwitch") as HTMLInputElement;
        if (input != undefined && !input.checked) {
            input.checked = true;
        }
        this.sendModalChanged(false);
    }

    private sendModalChanged(open: boolean) {
        if (open) {
            this.modalChanged.emit(true);
        } else {
            setTimeout(() => this.modalChanged.emit(false), 250);
        }
    }

    // CC chip removal
    private centerToRemove: CostCenterVM;

    onRemoveCostCenter(center: CostCenterVM) {
        if (this.centerName.hasError) {
            // Don't popup if rename has error
            return;
        }
        
        this.sendModalChanged(true);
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

        data.title = this.myTl('removeCenter_title');
        data.paragraphs = [this.myTl('removeCenter_para1')];

        data.inputLabel = this.myTl('removeCenter_label');
        data.confirmText = this.myTl("removeCenter_remove").toLocaleLowerCase();

        data.cancelText = this.translation.translate('cancel');
        data.okText = this.myTl('removeCenter_remove');

        data.validatorBlur = (logic): boolean => {
            logic.value = logic.value.trim();
            return true;
        }

        this.confirmModal.init(data);
        this.confirmModal.show();
    }

    private showRemoveLastCenterPopup() {
        this.confirmWhat = ModalOps.removeCenter;

        const data = new ConfirmModalData();
        data.modalClass = "modal-lg";
        data.width = "620px";

        data.title = this.myTl('removeLastCenter_title');
        data.paragraphs = [this.myTl('removeLastCenter_para1')];

        data.inputLabel = this.myTl('removeCenter_label');
        data.confirmText = this.myTl("removeCenter_remove").toLocaleLowerCase();

        data.cancelText = this.translation.translate('cancel');
        data.okText = this.translation.translate('ok');

        data.validatorBlur = (logic): boolean => {
            logic.value = logic.value.trim();
            return true;
        }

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

    onRemoveWbsType(type: WbsTypeVM) {
        this.sendModalChanged(true);
        this.wbsTypeToRemove = type;

        this.confirmWhat = ModalOps.removeWbs;

        const data = new ConfirmModalData();
        data.width = "400px";

        data.title = this.myTl('removeWbs_title');
        data.paragraphs = [this.myTl('removeWbs_para1')];

        data.inputLabel = this.myTl('removeCenter_label');
        data.confirmText = this.myTl("removeCenter_remove").toLocaleLowerCase();

        data.cancelText = this.translation.translate('cancel');
        data.okText = this.myTl('removeCenter_remove');

        data.validatorBlur = (logic): boolean => {
            logic.value = logic.value.trim();
            return true;
          }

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
        this.sendModalChanged(false);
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
        this.sendModalChanged(false);
    }

    onSidePanelClose() {
        if (this.name.hasError) {
            this.name.revertToOriginal();
        }
        if (this.centerName.hasError) {
            this.centerName.revertToOriginal();
        }
        this.editingCenterId = undefined;
        this.updating = false;
    }

    // Rename cost center
    maxCostCenterNameLength = CostCenterDto.constraints.name.maxLength;
    editingCenterId: string;
    readonly centerName = new TextInputLogic();

    validateCenterRenameBlur(): boolean {
        if (!this.centerName.hasValue) {
            this.centerName.errorCode = 'fieldIsRequired';
            return false;
        }

        if (this.centerName.hasChanges) {
            this.centerName.value = this.centerName.value.trim();
            const ln = this.centerName.value.toLowerCase();
            if (this.library.costCenters.any(p => p.id != this.editingCenterId && p.name.toLowerCase() === ln)) {
                this.centerName.errorCode = 'costCenterAlreadyExists';
                return false;
            }
        }

        return true;
    }

    onDoubleClick(center: CostCenterVM) {
        if (this.centerName.hasError) {
            return;
        }

        this.editingCenterId = center.id;
        this.centerName.setInitialValue(center.name);
        setTimeout(() => {
            const elem = document.getElementById("center-editor");
            if (elem) {
                elem.focus();
            }
        }, 250);
    }

    onEditorFocusOut() {
        if (!this.updating && !this.centerName.hasError && !this.centerName.hasChanges) {
            this.editingCenterId = undefined;
        }
    }

    private updating = false;

    applyChanges() {
        if (this.updating || this.centerName.hasError) {
            return;
        } 
        
        // Turn it on to avoid calling applyChanges and onEditorFocusOut twice
        this.updating = true;
        // Focus on side panel so that it won't close prematurely upon hitting Enter
        document.getElementById('panel').focus();

        if (!this.centerName.hasChanges) {
            this.updating = false;
            return true;
        }

        const patch = new JsonPatch();
        patch.replace("name", this.centerName.value);

        this.costCenterService.update(this.editingCenterId, patch).subscribe(
            (data: CostCenterDto) => {
                this.costCenterRenamed.emit(data);
                this.editingCenterId = undefined;
                this.updating = false;
            },
            (error: HttpErrorResponse) => {
                this.updating = false;
                if (error.status == 409) {
                    this.centerName.errorCode = 'costCenterAlreadyExists';
                } else {
                    console.log("Error updating cost center name", error);
                }
            }
        );
    }
}

enum ModalOps {
    priceEnabled = "priceEnabled",
    removeCenter = "removeCenter",
    removeWbs = "removeWbs"
}
