import { Component, EventEmitter, Input, Output, SimpleChanges, ChangeDetectorRef } from "@angular/core";
import { Key } from "wijmo/wijmo";

import { ChipItem, BaseChipConfig, ChipSelectionLogic, ChipComponent } from "../chip/ChipComponent"
import { TextInputLogic } from "../common/TextInputLogic"

export const ChipWbsBoxConsts = {
    maxLengths: {
        name: 50,
    }
}
// Chip in WBS bounding box in cost library creation wizard
@Component({
    selector: 'chip-wbsbox',
    templateUrl: './ChipWbsBoxComponent.html',
    styleUrls: [
        "./ChipWbsBoxComponent.css"
    ]
})
export class ChipWbsBoxComponent {
    @Input() id: string;
    @Input() textInput: TextInputLogic;
    @Input() config: BaseChipConfig;
    @Input() wbsBoxTitle: string;
    // Multiple rows or single
    @Input() set multiple(value: boolean) { this.chipSelector.multiple = value; }
    // Must have id and name props
    @Input() maxLength: number;
    @Input() isReadOnly: boolean = true;
    @Input() isVisible: boolean = false;
    @Input() placeHolder: string;
    @Output() onCostCenter = new EventEmitter<any>();
    @Output() onCostcenterRemove = new EventEmitter<any>();
    @Output() onEditCostCenterRemove = new EventEmitter<any>();
    @Output() onTogglePlaceholder = new EventEmitter<any>();
    @Output() onErrorValidator = new EventEmitter<any>();
    //For Input Field
    @Input() backgroundColor: string;
    @Input() cssBorderBottom: string;
    placeHolderCache: string;
    @Input() includeMagicLabel: boolean;
    @Input() label: string;
    @Input() itemsSource: any[];
    @Input() cssMarginBottom: string;
    @Input() cssMarginBtm: string;
    @Input() cssMarginBtmForError: string;
    items: ChipItem[] = [];
    private chipSelector = new ChipSelectionLogic();
    public consts = ChipWbsBoxConsts;

    constructor(
        private changeDetectionRef: ChangeDetectorRef
    ) {
        this.textInput = new TextInputLogic();
        this.textInput.validatorKey = () => this.validateNameKey();
    }

    ngOnInit(): void {
        this.placeHolderCache = this.placeHolder;
    }

    ngAfterViewChecked() {
        this.setBackgroundColor();
        this.setBorderBottom();
        this.setMarginBottom();
        this.setMarginBtm();
        this.setMarginBtmForError();
       // this.calculateWidth();
        this.changeDetectionRef.detectChanges();
    }

    // Its first call is before ngOnInit's
    ngOnChanges(changes: SimpleChanges) {
        if (changes.itemsSource && changes.itemsSource.currentValue) {
            this.addChips();
        }
    }

    private addChips() {
        this.itemsSource.sort((a, b) => Object.throwIfUndefined(a.name).localeCompare(Object.throwIfUndefined(b.name))).forEach(i => { this.addChip(i, true) });
    }

    saveChip(chipId: string) {
        const item = this.items.firstOrDefault(i => i.id == chipId);
        if (item)
            console.log(`TODO: Save chip: ${chipId}, ${item.text}`);
    }

    removeChip(chipId: string) {
        const item = this.items.firstOrDefault(i => i.id == chipId);
        if (item) {
            console.log(`TODO: Handle removed chip ${chipId}`);
            this.items.remove(item);
            this.placeHolderText();
            this.calculateWidth();
        }
        if (this.onCostcenterRemove) {
            this.onCostcenterRemove.emit(item);
        }
    }

    removeEditingChip(chipId: string){
        const item = this.items.firstOrDefault(i => i.id == chipId);
        if (item) {
            console.log(`TODO: Handle removed chip ${chipId}`);
            this.items.remove(item);
            this.placeHolderText();
            this.calculateWidth();
        }
        if (this.onEditCostCenterRemove) {
            this.onEditCostCenterRemove.emit(item);
        }
    }

    chipClicked(arg: [string, MouseEvent]) {
      //  Just use default impl.
        this.chipSelector.chipClicked(arg[0], arg[1].shiftKey, this.items);
    }

    // public for unit test, which will call updateMultiRow separately
    addChip(value: any, update: boolean) {
        // TODO: Check duplicate
        if (value && value["name"] && value["name"].length > 0) {
            // TODO: Other id policy
            const item = this.config.createChipItem(`${value["id"]}`, value["name"]);
            this.items.push(item);
            this.placeHolderText();
        }
    }

    onKeyUp(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter) {
            this.addingCostCenter();
        }
        this.calculateWidth();
    }

    calculateWidth() {
        let elem = document.getElementById("textInput") as HTMLInputElement;
        if (this.textInput.value && this.textInput.value.length > 0) {
            elem.style.width = elem.value.length + 5 + "ch";
        }
        else {
            elem.style.width = "40px";
        }
        if (this.items && this.items.length === 0 && elem.value.length === 0) {
            elem.style.width = "100%";
        }
    }

    addingCostCenter() {
        if (this.textInput.hasValue && this.textInput.value && this.textInput.value.trim() !== "") {
            if (this.items && this.items.length > 0) {
                var existingItems = this.items.find(x => x.text === this.textInput.value);
                if (!existingItems) {
                    this.onCostCenter.emit(this.textInput.value);
                    this.textInput.value = "";
                }
                else {
                    this.textInput.errorCode = "FieldDataError_CostCenterAlreadyExists";
                    return;
                }
            } else {
                this.onCostCenter.emit(this.textInput.value);
                this.textInput.value = "";
            }
        }        
    }

    // event: KeyboardEvent;
    validateNameKey(): boolean {
        if (this.textInput.value.length > this.consts.maxLengths.name) {
            this.textInput.errorCode = "FieldDataError_FieldMustBe50Chars";
            this.textInput.errorArgs = { maxLength: this.consts.maxLengths.name };
            return false;
        }
        if (this.items.length < 1 && this.textInput.value && this.textInput.value.trim() == "") {
            this.textInput.errorCode = "FieldDataError_FieldCannotBeEmpty";
            return false;
        }
        this.textInput.errorCode = "";
        return true;
    }
    
    onTabKeyAddCostCenter(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.addingCostCenter();
        }
        this.calculateWidth();
        event.preventDefault();
    }

    @Output() OnFocusEvent = new EventEmitter();
    @Output() OnFocusOutEvent = new EventEmitter();

    setReadOnlyOnFocusIEFix(newFocusState: boolean) {
        // For ellipsis input to work on Edge
        // https://github.com/OfficeDev/office-ui-fabric-react/issues/831
        const input = document.getElementById(this.id) as HTMLInputElement;
        input.readOnly = !newFocusState || this.isReadOnly;
    }

    onFocus(event) {
        this.setReadOnlyOnFocusIEFix(true);
        this.textInput.focused = true;
        this.OnFocusEvent.emit();
    }

    onFocusOut(event) {
        this.textInput.focused = false;
        this.OnFocusOutEvent.emit();
    }

    setBackgroundColor(): void {
        if (!this.backgroundColor || this.textInput.focused)
            this.backgroundColor = 'white';
    }

    setBorderBottom(): void {
        if (!(this.cssBorderBottom && !this.textInput.focused)) {
            this.cssBorderBottom = this.textInput.borderBottom;
        } else {
            this.cssBorderBottom = 'white';
        }
    }

    setMarginBottom(): void {
        if ((this.textInput.focused && this.textInput.value === undefined) || (this.textInput.focused && this.textInput.value === "")) {
            this.cssMarginBottom = "128px";
        } else if ((!this.textInput.focused && this.textInput.value === undefined) || (!this.textInput.focused && this.textInput.value === "")) {
            this.cssMarginBottom = "131px";
        }
        else {
            this.cssMarginBottom = "0px"
        }
    }

    setMarginBtm(): void {
        if (this.textInput.focused && this.textInput.value && this.textInput.value !== "") {
            this.cssMarginBtm = "128px";
        } else if (!this.textInput.focused && this.textInput.value && this.textInput.value !== "") {
            this.cssMarginBtm = "131px";
        } else {
            this.cssMarginBtm = "131px";
        }
    }

    setMarginBtmForError(): void {
        if (this.textInput.focused && this.textInput.hasError) {
            this.cssMarginBtmForError = "128px";
        } else if (!this.textInput.focused && this.textInput.hasError) {
            this.cssMarginBtmForError = "131px";
        } else {
            this.cssMarginBtmForError = "0px";
        }
    }

    get getMarginBottom(): string {
        return this.cssMarginBottom;
    }

    get getMarginBtm(): string {
        return this.cssMarginBtm;
    }

    get getBorderBottom(): string {
        return this.cssBorderBottom;
    }
    get getMarginBtmForError(): string {
        return this.cssMarginBtmForError;
    }

    get getBackgroundColor() {
        if (this.backgroundColor && !this.textInput.focused)
            return this.backgroundColor;
        else
            return 'white';
    }

    placeHolderText() {
        if (this.items && this.items.length > 0) {
            this.placeHolder = "";
        } else {
            this.placeHolder = this.placeHolderCache;
        }
        if (this.onTogglePlaceholder) {
            this.onTogglePlaceholder.emit(this.items);
        }
    }

    get showMagicLabel(): boolean {
        return this.textInput.hasValue || this.items.length > 0;
    }
}       
