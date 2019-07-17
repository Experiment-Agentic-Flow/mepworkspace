import { Component, Input, Output, EventEmitter, SimpleChanges } from "@angular/core";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { WbsTypeVM } from "apps/twineui/src/app/viewModel/wbstype";
import { CostCenterVM } from "apps/twineui/src/app/viewModel/costcenter";
import { DateTimeFormats } from "../../../common/localization/DateTimeFormats";
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { CostLibraryCreationComponentConsts } from "../create/create.component";
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';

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

    @Input() library: LibraryDataVM;
    @Output() nameChanged = new EventEmitter<string>()

    consts = CostLibraryCreationComponentConsts;
    readonly name = new TextInputLogic();
    isEditing = false;

    get wbsTypes(): WbsTypeVM[] {
        return this.library.wbsTypes;
    }

    get costCenters(): CostCenterVM[] {
        return this.library.costCenters;
    }

    constructor(public readonly dateTimeFormats: DateTimeFormats, private readonly service: CostLibraryService) {
        this.name.validatorKey = () => this.validateNameKey();
        this.name.validatorBlur = () => this.validateNameBlur();
    }

    ngOnInit() {
        this.service.get().subscribe(
            (data: any[]) => {
                for (let i = 0; i < data.length; i++){
                    this.libIdNames[data[i].id] = data[i].name;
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

    validateNameKey(): boolean {
        if (this.name.value.length > this.consts.maxLengths.costLibraryName) {
            this.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
            this.name.errorArgs = { maxLength: this.consts.maxLengths.costLibraryName };
            return false;
        }
    
        if (this.name.value.length > 0 && this.name.value.length < this.consts.minLengths.LibraryName) {
            this.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
            this.name.errorArgs = { minLength: this.consts.minLengths.LibraryName };
            return false;
        }
    
        this.name.errorCode = '';
        return true;
    }

    validateNameBlur(): boolean {
        if (!this.name.hasValue || this.name.value.trim() == '') {
            this.name.errorCode = 'FieldDataError_FieldIsRequired';
            return false;
        }
        if (this.name.dirty && this.name.value != undefined) {
            let trim = this.name.value.trim();
            if (this.name.value != trim) this.name.value = trim;

            if (this.name.value.length > this.consts.maxLengths.costLibraryName) {
                this.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
                this.name.errorArgs = { maxLength: this.consts.maxLengths.costLibraryName };
                return false;
            }

            if (this.name.value.length > 0 && this.name.value.length < this.consts.minLengths.LibraryName) {
                this.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
                this.name.errorArgs = { minLength: this.consts.minLengths.LibraryName };
                return false;
            }

            if (this.name.hasError) return false;
        }

        let nameInUse = false;
        if (this.libIdNames && this.name.dirty) {
            nameInUse = Object.values(this.libIdNames).any(n => n.toLowerCase() === this.name.value.toLowerCase());
            this.name.errorCode = nameInUse ? 'FieldDataError_CostLibraryAlreadyExists' : '';
        }
        return !nameInUse;
    }

    changeName() {
        if (this.name.hasChanges){
            const newName = this.name.value.trim();
            console.log(`changeName: newName=${newName}`)
            const patch = new JsonPatch();
            patch.replace("/name", newName);

            this.service.update(this.library.id, patch).subscribe(
                () => {
                    this.library.name = newName;
                    console.log(`changeName: libName=${this.library.name}`)
                    this.libIdNames[this.library.id] = newName;
                    this.isEditing = false;
                    this.nameChanged.emit(newName);
                },
                error => console.log("Error updating name", error)
            );
        } else {
            this.isEditing = false;
        }
    }

    toggleOnline(){
        const patch = new JsonPatch();
        patch.replace("/isOnline", this.library.isOnline);

        this.service.update(this.library.id, patch).subscribe(
            () => {},
            error => console.log("Error updating isOnline", error)
        );
    }

    private libIdNames: {[id: string]: string} = {}
}
