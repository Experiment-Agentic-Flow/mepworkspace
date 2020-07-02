import { Component, Input, Output, EventEmitter } from "@angular/core";
import { Key } from '@grapecity/wijmo';

export class PanelToolbarItem {
    name: string;
    caption: string;
    icon: string;
    disabled: boolean = false;
    selected: boolean = false;
    visible: boolean = true;
}

@Component({
    selector: "panel-toolbar",
    templateUrl: "./panel-toolbar.component.html",
    styleUrls: [
        "./panel-toolbar.component.css"
    ]
})
export class PanelToolbarComponent {
    @Input() items: PanelToolbarItem[] = [];
    @Input() expandCollapseTitles: string[] = ['Expand', 'Collapse'];
    @Output() itemClicked = new EventEmitter<string>();

    expanded: boolean = false;

    get visibleItems() { return this.items.filter(it => it.visible); }

    toolbarClick(name: string): void {
        if (name == 'toggle') {
            this.expanded = !this.expanded;
        } else {
            let item = this.items.mustFind(it => it.name == name);
            if (item.disabled) return;

            let selected = this.items.firstOrDefault(it => it.selected);
            if (selected) selected.selected = false;
            
            item.selected = true;
            this.itemClicked.emit(name);
        }
    }

    onKeyUpItem(event: KeyboardEvent, name: string) {
        if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
            this.toolbarClick(name);
        }
    }

    @Input() set sidePanelVisible(value: boolean) {
        if (!value) {
            let item = this.items.firstOrDefault(it => it.selected);
            if (item) item.selected = false;
        }
    }
}