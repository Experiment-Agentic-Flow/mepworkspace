// TODO: disabled style
import { Component, Input, Output, SimpleChanges, EventEmitter, ChangeDetectorRef } from "@angular/core"
import { Key } from "wijmo/wijmo";
import { BaseDropdown, BsBaseItem } from "./BaseDropdown"
import { BaseInputLogic } from "./textinput/BaseInputLogic"

// Checkbox combo box based on Bootstrap 4 and supporting built-in types and objects with text/key properties
// Note: Callers must set icon since BaseDropdown no longer does it
@Component({
    selector: "bs-check-box-combo-box",
    templateUrl: "./BsCheckBoxComboBoxComponent.html",
    styleUrls: [
        "./BaseDropdown.css",
        "./BsComboBoxComponent.css",
        "./BsCheckBoxComboBoxComponent.css"
    ]
})
export class BsCheckBoxComboBoxComponent extends BaseDropdown {
    // Optional
    @Input() placeholder: string;
    // Custom class for the box
    @Input() comboClass = "combo-outer";
    // Use it to specify color, esp. ng::deep when needed
    @Input() iconColor = "black";
    @Input() iconSize = "32px";
    @Input() fontSize = "16px";
    @Input() cssBorderBottom: string;
    @Input() isCssNoBorder: boolean = false;

    @Input() checkedItemIds: string[];
    @Input() includeOkCancel: boolean;
    // Still needed?
    @Input() required = false;

    @Output() focusout = new EventEmitter();
    @Output() onChecked = new EventEmitter<string>();
    @Output() onClosed = new EventEmitter<boolean>();

    // Copied from combo-box
    focused = false;
    isError: boolean = false;
    errorArgs: object | string[];
    selectedText: string;

    get hasError() { return this.isError }

    // May follow simple-text-input's
    get borderBottom() {
        if (this.hasError)
            return "2px solid #E72B2D";
        else if (this.focused)
            return "2px solid #009AD9";
        else if (!this.isCssNoBorder)
            return "1px solid #EAEAEF";
        
        return "none";
    }

    get backgroundColor() {
        if (this.disabled)
            return "#F9F9FB";

        return "white";
    }

    get color() {
        if (this.disabled)
            return "#9D9DA6";

        return "#363545";
    }

    constructor(private changeDetectionRef: ChangeDetectorRef) {
        super();
    }

    ngOnInit() {
        this.iconClass = "combo-icon";
    }

    // Its first call is before ngOnInit's
    ngOnChanges(changes: SimpleChanges) {
        if (changes.itemsSource && changes.itemsSource.currentValue){
            this.items = BsBaseItem.sourceToItems(this.itemsSource, (text: string) => new BsBaseItem(text), this.textPath, this.keyPath);
        }
    }

    ngAfterContentChecked() {
        this.loadSelectedText();
        this.setBorderBottom();
        this.changeDetectionRef.detectChanges();
    }

    setBorderBottom(): void {
        if (!(this.cssBorderBottom && !this.focused)) {
            this.cssBorderBottom = this.borderBottom;
        } else {
            this.cssBorderBottom = 'white';
        }
    }
    get getBorderBottom(): string {
        return this.cssBorderBottom;
    }

    onClick() {
        this.isError = false;
    }
    
    // Still needed?
    onFocusOut() {
        if (!this.hasError) {
            this.focused = false;
            this.focusout.emit();
        } else {
            document.getElementById(this.id).focus();
            this.focused = true;
            if (event){
                event.preventDefault();
                event.stopPropagation();
            }
        }
    }

    onKeyDown(event: KeyboardEvent, item: BsBaseItem) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.checkBoxClicked(item.key);
            event.stopPropagation();
        }
    }

    // From CheckBoxComboBoxComponent
    loadSelectedText() {
        let commaTextList = "";
        if (this.itemsSource) {
            this.itemsSource.forEach(item => {
                if (this.checkedItemIds.any(id => id === item.id)) {
                    commaTextList += ", " + item.name;
                }
            });

            this.selectedText = commaTextList.substring(2);
        }
    }
    
    checkBoxClicked(key: string) {
        if (this.checkedItemIds) {
            const index = this.checkedItemIds.indexOf(key);
            if (index < 0)
                this.checkedItemIds.push(key);
            else
                this.checkedItemIds.splice(index, 1);

            this.loadSelectedText();
            this.onChecked.emit(key);
        }
    }

    okClicked() {
        if (this.onClosed)
            this.onClosed.emit(true);
    }

    cancelClicked() {
        if (this.onClosed)
            this.onClosed.emit(false);
    }

    get okButtonEnabled(): boolean {
        return true;
    }

    get cancelButtonEnabled(): boolean {
        return true;
    }

    isChecked(key: string): boolean {
        return this.checkedItemIds && this.checkedItemIds.any(id => id === key);
    }
}
