// TODO: disabled style
import { Component, Input, Output, ContentChild, TemplateRef, SimpleChanges, EventEmitter, ChangeDetectorRef } from "@angular/core"
import { Key } from "wijmo/wijmo";
import { BaseDropdown, BsBaseItem } from "./BaseDropdown"

// Declarative combo box based on Bootstrap 4 and supporting built-in types and objects with text/key properties
// Note: Callers must set icon since BaseDropdown no longer does it
// See comment in filter-combobox-component.html for limitation. Would be great if we can solve it!
@Component({
    selector: "bs-combo-box",
    templateUrl: "./BsComboBoxComponent.html",
    styleUrls: [
        "./BaseDropdown.css",
        "./BsComboBoxComponent.css"
    ]
})
export class BsComboBoxComponent extends BaseDropdown {
    // Need true for valid itemTemplate
    @ContentChild(TemplateRef, { static: true }) itemTemplate: TemplateRef<any>;

    // Optional
    @Input() placeholder: string;
    // Custom class for the box
    @Input() comboClass = "combo-outer";
    // Use it to specify color, esp. ng::deep when needed
    @Input() leftIcon: string;
    @Input() leftIconClass = "combo-icon";
    @Input() iconColor = "black";
    @Input() iconSize = "32px";
    @Input() fontSize = "16px";
    @Input() cssBorderBottom: string;
    @Input() isChangeBackgroungColor: string = '';
    @Input() inheritBackground: boolean = false;
    @Input() disabled: boolean = false;
    @Input() isCssNoBorder: boolean = false;
    @Input() itemIcon: string[];
    @Input() itemFontIcon = false;

    @Output() focusout = new EventEmitter();
    @Output() focus = new EventEmitter();
    @Output() OnFocusOutEvent = new EventEmitter();
    @Output() OnValidateSelectedValue = new EventEmitter<any>();

    get selectedItem() {
        return this._selectedItem;
    }
    @Input() set selectedItem(value: any) {
        if (value && this.items && this.items.length > 0)
            this.findSelected(value);
    }

    get selectedValue() {
        return this._selectedValue;
    }
    @Input() set selectedValue(value: string) {
        if (value && this.items && this.items.length > 0) {
            this.findSelectedValue(value);
        }
    }

    // Copied from combo-box
    focused = false;
    public isError: boolean = false;
    public errorArgs: object | string[];

    public get hasError() { return this.isError }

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
        if (this.inheritBackground) {
            return "inherit";
        }
        else if (this.disabled) {
            return "#F9F9FB";
        }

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
        this.useTemplate = this.itemTemplate != undefined;
        //DW: TEST
        //this.hasError = !this.selectedItem
    }

    // Its first call is before ngOnInit's
    ngOnChanges(changes: SimpleChanges) {
        //console.log("ngOnChanges", changes);
        if (changes.itemsSource && changes.itemsSource.currentValue)
            this.items = BsBaseItem.sourceToItems(this.itemsSource, (text: string) => new BsBaseItem(text), this.textPath, this.keyPath);

        if (this.items && this.items.length > 0) {
            if (changes.selectedItem && changes.selectedItem.currentValue) {
                this.findSelected(changes.selectedItem.currentValue);
            } else if (changes.selectedValue && changes.selectedValue.currentValue) {
                this.findSelectedValue(changes.selectedValue.currentValue);
            }
        }
    }

    ngAfterContentChecked() {
        //this.setBorderBottom();
        //this.changeDetectionRef.detectChanges();
    }

    itemClicked(item: BsBaseItem) {
        this._selectedItem = item;
        if (this.onItem) {
            this.onItem.next(item.key);
        }
        if (item.text != undefined) {
            this.focused = false;
            this.isError = false;
        }
    }

    /*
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
    */

    onClick() {
        this.isError = false;
    }

    onKeyUp(event: KeyboardEvent) {
        if (event.keyCode === Key.Tab || event.keyCode === Key.Up || event.keyCode === Key.Down) {
            // This will flicker the blue line. Still need the line?
            this.focused = true;
            if (this.focused) {
                this.isError = false;
                document.getElementById(this.id).focus();
            }
            return;
        }
    }

    onTabSelectItem(event: KeyboardEvent, item: BsBaseItem) {
        if (event.keyCode === Key.Space) {
            this.itemClicked(item);
        }
    }
    onFocusOut() {
        this.validateSelectedValue();
        if (this.selectedItem != undefined) {
            this.isError = false;
        }
        if (!this.hasError) {
            this.focused = false;
            this.focusout.emit();
            if (this.OnFocusOutEvent) {
                this.OnFocusOutEvent.emit();
            }
        } else {
            document.getElementById(this.id).focus();
            this.focused = true;
            if (event) {
                event.preventDefault();
                event.stopPropagation();
            }
        }
    }

    onFocus() {
        this.focused = true;
        this.focus.emit();
    }

    validateSelectedValue() {
        if (this.OnValidateSelectedValue) {
            this.OnValidateSelectedValue.emit(this);
        }
    }

    private findSelected(value: any) {
        // Doesn't handle undefined/unfound value
        let key = this.keyPath ? value[this.keyPath] : value;
        this._selectedItem = this.items.mustFind(i => i.key == key);
        //console.log(`found selected: ${this._selectedItem.text}`);
    }

    private findSelectedValue(value: any) {
        this._selectedValue = value;
        if (value)
            this._selectedItem = this.items.mustFind(i => i.key == value);
        else
            this._selectedItem = undefined;
    }

    private _selectedItem: BsBaseItem;
    private _selectedValue: string;
}
