import { Component, Input, Output, EventEmitter, SimpleChanges } from "@angular/core";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { LibraryDataDto } from "apps/twineui/src/app/dto/librarydata";
import { WbsTypeVM } from "apps/twineui/src/app/viewModel/wbstype";
import { CostCenterVM } from "apps/twineui/src/app/viewModel/costcenter";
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

    @Input() library: LibraryDataVM;
    @Output() libraryUpdated = new EventEmitter<LibraryDataDto>()

    consts = CostLibraryCreationComponentConsts;
    readonly name = new TextInputLogic();
    focusHelper = new FocusHelper();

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
        if (this.libIdNames && this.name.dirty) {
            for (let id in this.libIdNames){
                if (id !== this.library.id && this.libIdNames[id].toLowerCase() === this.name.value.toLowerCase()) {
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
                    this.libIdNames[this.library.id] = data.name;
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

    togglePricing() {
        console.log("TODO: togglePricing")
    }
    
    private libIdNames: {[id: string]: string} = {}
}
