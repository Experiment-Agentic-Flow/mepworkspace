import { Component, Input, ContentChild, TemplateRef, SimpleChanges } from "@angular/core"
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
    @ContentChild(TemplateRef) itemTemplate: TemplateRef<any>;

    // Optional
    @Input() placeholder: string;
    @Input() title = "";
    // Custom class for the box
    @Input() comboClass = "combo-outer";
    // Use it to specify color, esp. ng::deep when needed
    @Input() leftIcon: string;
    @Input() leftIconClass = "combo-icon";
    // Set it to use different configuration
    @Input() isMedium: boolean;

    get selectedItem() {
        return this._selectedItem;
    }
    @Input() set selectedItem(value: any) {
        if (this.items)
            this.findSelected(value);
    }

    get selectedValue() {
        return this._selectedValue;
    }
    @Input() set selectedValue(value: string) {
        if (this.items){
            this.findSelectedValue(value);
        }
    }

    iconSize: string;
    fontSize: string;

    // Copied from combo-box
    focused = false;
    hasError = false;
    isError = false;

    ngOnInit() {
        this.iconClass = "combo-icon";
        this.iconSize = this.isMedium ? "24px" : "32px";
        this.fontSize = this.isMedium ? "12px" : "16px";
        this.useTemplate = this.itemTemplate != undefined;
    }

    // Its first call is before ngOnInit's
    ngOnChanges(changes: SimpleChanges) {
        //console.log("ngOnChanges", changes);
        if (changes.itemsSource && changes.itemsSource.currentValue)
            this.items = BsBaseItem.sourceToItems(this.itemsSource, (text: string) => new BsBaseItem(text), this.textPath, this.keyPath);

        if (changes.selectedItem && changes.selectedItem.currentValue) {
            this.findSelected(changes.selectedItem.currentValue);
        } else if (changes.selectedValue && changes.selectedValue.currentValue) {
                this.findSelectedValue(changes.selectedValue.currentValue);
            }
    }

    itemClicked(item: BsBaseItem) {
        this._selectedItem = item;
        this.onItem.next(item.key);
    }

    private findSelected(value: any) {
        // Doesn't handle undefined/unfound value
        let key = this.keyPath ? value[this.keyPath] : value;
        this._selectedItem = this.items.mustFind(i => i.key == key);
        //console.log(`found selected: ${this._selectedItem.text}`);
    }

    private findSelectedValue(value: any) {
        this._selectedValue = value;
        this._selectedItem = this.items.mustFind(i => i.key == value);
    }

    private _selectedItem: BsBaseItem;
    private _selectedValue: string;
}
