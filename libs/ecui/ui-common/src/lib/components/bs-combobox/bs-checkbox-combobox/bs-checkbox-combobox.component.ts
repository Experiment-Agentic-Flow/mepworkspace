import { Component, Input, Output, SimpleChanges, EventEmitter, ChangeDetectorRef, OnInit, OnChanges, AfterContentChecked } from "@angular/core";
import { Key } from "@grapecity/wijmo";
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { BaseDropdown, BsBaseItem } from "../../bs-dropdown/base-dropdown/base-dropdown";
import { KeyboardEventKey } from '../../common/keyboard';

export class SelectAllCheckbox {
    id: string;
    name: string; 
  
    constructor(name: string) {
      this.id = FieldUtils.createGuidString();
      this.name = name;
    }
  }

// Checkbox combo box based on Bootstrap 4 and supporting built-in types and objects with text/key properties
// Note: Callers must set icon since BaseDropdown no longer does it
@Component({
    // tslint:disable-next-line: component-selector
    selector: "bs-check-box-combo-box",
    templateUrl: "./bs-checkbox-combobox.component.html",
    styleUrls: [
        "./../../bs-dropdown/base-dropdown/base-dropdown.css",
        "./../bs-combobox.component.css",
        "./bs-checkbox-combobox.component.css"
    ]
})
export class BsCheckBoxComboBoxComponent extends BaseDropdown implements OnInit, OnChanges, AfterContentChecked {
    // Optional
    @Input() placeholder: string;
    // Custom class for the box
    @Input() comboClass = "combo-outer";
    // Use it to specify color, esp. ng::deep when needed
    @Input() iconColor = "black";
    @Input() iconSize = "32px";
    @Input() fontSize = "16px";
    @Input() cssBorderBottom: string;
    @Input() isCssNoBorder = false;

    @Input() checkedItemIds: string[];
    @Input() includeOkCancel: boolean;
    // @Input() includeSelectAllOption: boolean;
    // Still needed?
    @Input() required = false;

    @Input("includeSelectAllOption") set setIncludeSelectAllOption(value: string) {
        if(value) {
            console.log('includeSelectAllOption', value);
            this.selectAllItem = new SelectAllCheckbox(value);
            this.itemsSource.splice(0, 0, this.selectAllItem);
        }
    }

    @Output() focusOut = new EventEmitter();
    @Output() checkBoxChanged = new EventEmitter<string>();
    @Output() allOptionCheckBoxChanged = new EventEmitter<{ newValue: string[], allSelected: boolean}>();
    @Output() buttonClicked = new EventEmitter<boolean>();

    // Copied from combo-box
    focused = false;
    isError = false;
    errorArgs: object | string[];
    selectedText: string;
    selectAllItem: SelectAllCheckbox;
    isSelectAllOptionSelected= false;
    get hasError() { return this.isError }

    // May follow simple-text-input's
    get borderBottom() {
        if (this.hasError)
            return "2px solid #E72B2D";
        else if (this.focused)
            return "2px solid #009AD9";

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
        if (changes.itemsSource && changes.itemsSource.currentValue) {
            this.items = BsBaseItem.sourceToItems(this.itemsSource, (text: string) => new BsBaseItem(text), this.textPath, this.keyPath);
        }
    }

    ngAfterContentChecked() {
        this.loadSelectedText();
        //uncomment when required
        // this.setBorderBottom();
        this.changeDetectionRef.detectChanges();
    }

    get liveBorderBottom() {
        //console.log("BsCheckBoxComboBoxComponent liveBorderBottom called");
        if (this.hasError) 
            return '2px solid #E72B2D';
        else if (this.focused) 
            return '2px solid #009AD9';
        else if (!this.isCssNoBorder) 
            return '1px solid #EAEAEF';
    
        return 'none';
      }

    setBorderBottom(): void {
        if (!(this.cssBorderBottom && !this.focused)) {
            this.cssBorderBottom = this.borderBottom;
        } 
        else {
            this.cssBorderBottom = '1px solid #EAEAEF';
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
            this.focusOut.emit();
        } else {
            const element = document.getElementById(this.id);

            if (element) {
                element.focus();
            }

            this.focused = true;
            // tslint:disable-next-line: deprecation
            if (event) {
                // tslint:disable-next-line: deprecation
                event.preventDefault();
                // tslint:disable-next-line: deprecation
                event.stopPropagation();
            }
        }
    }

    onFocus() {
        this.focused = true;
    }

    onKeyDown(event: KeyboardEvent, item: BsBaseItem) {
        if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
            this.checkBoxClicked(item.key);
            event.stopPropagation();
        }
    }

    // From CheckBoxComboBoxComponent
    loadSelectedText() {
        let commaTextList = "";
        if (this.itemsSource) {
            if(this.checkedItemIds.includes(this.selectAllItem?.id)) {
                commaTextList += ", " + this.selectAllItem.name;
            } else {
                this.itemsSource.forEach(item => {
                    if (this.checkedItemIds.any(id => id === item.id)) {
                        commaTextList += ", " + item.name;
                    }
                });
            }
            this.selectedText = commaTextList.substring(2);
        }
    }

    checkBoxClicked(key: string) {
        if (this.checkedItemIds && !this.selectAllItem) {
            console.log('!selectAllItem', this.checkedItemIds)
            const index = this.checkedItemIds.indexOf(key);
            if (index < 0)
                this.checkedItemIds.push(key);
            else
                this.checkedItemIds.splice(index, 1);

            this.loadSelectedText();
            this.checkBoxChanged.emit(key);
        }
        if (this.selectAllItem) {
            const index = this.checkedItemIds.indexOf(key);
            const selectAllOptionIndex = this.checkedItemIds.indexOf(this.selectAllItem.id);

            if (!this.checkedItemIds.any(id => id === this.selectAllItem.id) && this.selectAllItem.id === key) {
                this.checkedItemIds = [];
                this.isSelectAllOptionSelected = true;
                this.itemsSource.forEach(item => {
                    if (item) {
                        this.checkedItemIds.push(item.id);
                    }
                });
            }
            else if (this.checkedItemIds.includes(this.selectAllItem.id) && this.selectAllItem.id === key) {
                this.checkedItemIds = [];
                this.isSelectAllOptionSelected = false;
            }
            else if (this.checkedItemIds.includes(this.selectAllItem.id) && this.selectAllItem.id !== key) {
                this.checkedItemIds.splice(index, 1);
                this.checkedItemIds.splice(selectAllOptionIndex, 1);
                this.isSelectAllOptionSelected = false;
            }
            else if (!this.checkedItemIds.includes(this.selectAllItem.id) && this.selectAllItem.id !== key && index < 0) {
                this.checkedItemIds.push(key);
                if (this.checkedItemIds.length === this.itemsSource.length - 1) {
                    this.checkedItemIds = [];
                    this.isSelectAllOptionSelected = true;
                    this.itemsSource.forEach(item => {
                        if (item) {
                            this.checkedItemIds.push(item.id);
                        }
                    });
                }
            }
            else {
                this.isSelectAllOptionSelected = false;
                this.checkedItemIds.splice(index, 1);
            }

            this.loadSelectedText();
            this.allOptionCheckBoxChanged.emit({newValue: this.checkedItemIds,allSelected: this.isSelectAllOptionSelected});
        }
    }

    okClicked() {
        if (this.buttonClicked)
            this.buttonClicked.emit(true);
    }

    cancelClicked() {
        if (this.buttonClicked)
            this.buttonClicked.emit(false);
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
