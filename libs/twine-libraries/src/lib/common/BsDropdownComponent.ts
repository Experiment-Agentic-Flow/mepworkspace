import { Component, Input, Output, EventEmitter, ContentChild, TemplateRef, SimpleChanges } from "@angular/core"
import { Router } from "@angular/router"
import { LocalizationManager } from "./localization/LocalizationManager"
import { BaseDropdown, DropdownItem, BsBaseItem } from "./BaseDropdown"

// Declarative drop down menu based on Bootstrap 4 and supporting built-in types and objects with text/key properties
// Wijmo ComboBox can't be customized to use our down arrow and remove the vertical line on the left
// TODO: Unit tests
@Component({
    selector: "bs-dropdown",
    templateUrl: "./BsDropdownComponent.html",
    styleUrls: [
        "./buttons/TextButton.css",
        "./buttons/PrimaryButtonComponent.css",
        "./BaseDropdown.css",
        "./BsDropdownComponent.css"
    ]
})
export class BsDropdownComponent extends BaseDropdown {
    @ContentChild(TemplateRef) itemTemplate: TemplateRef<any>;

    // Optional
    @Input() text: string;
    @Input() buttonClass = "text-button primary-button";
    @Input() charIcon: string;
    @Input() isChevronIconNotVisible: boolean= false;

    constructor(private router: Router) {
        super();
    }

    ngOnInit() {
        this.useTemplate = this.itemTemplate != undefined;
    }

    // Its first call is before ngOnInit's
    ngOnChanges(changes: SimpleChanges) {
        if (changes.itemsSource && changes.itemsSource.currentValue)
            this.items = BsBaseItem.sourceToItems(this.itemsSource, (text: string) => new DropdownItem(text), this.textPath, this.keyPath);
    }

    itemClicked(item: BsBaseItem) {
        let di = item as DropdownItem;
        // Prefer url to action
        if (di.url)
            this.router.navigate([di.url]);
        // And then key
        else if (di.action)
            di.action();
        else
            this.onItem.emit(item.key);
    }
}
