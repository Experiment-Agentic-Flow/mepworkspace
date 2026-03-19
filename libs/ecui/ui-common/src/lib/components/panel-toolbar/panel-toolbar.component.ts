import { Component, Input, Output, EventEmitter } from "@angular/core";
import { input, signal } from "@angular/core";
import { KeyboardEventKey } from '../../components/common/keyboard';
import { IconButtonComponent } from "../buttons/icon-button/icon-button.component";
import { NgClass } from "@angular/common";
import { Position } from 'devextreme/common';

export class PanelToolbarItem {
    translateKey: string;
    name: string;
    caption: string;
    panelTitle: string;
    icon: string;
    isSvgIcon: boolean = false;
    readonly isSeparator = signal(false);
    disabled = false;
    selected = false;
    visible = true;
}

@Component({
    selector: "panel-toolbar",
    templateUrl: "./panel-toolbar.component.html",
    styleUrls: [
        "./panel-toolbar.component.css"
    ],
    imports: [IconButtonComponent, NgClass]
})
export class PanelToolbarComponent {
    @Input() items: PanelToolbarItem[] = [];
    @Input() expandCollapseTitles: string[] = ['Expand', 'Collapse'];
    readonly useDxTooltip = input(false);
    @Input() tooltipPosition: Position = 'bottom';
    @Output() itemClicked = new EventEmitter<string>();

    expanded = false;

    get visibleItems() { return this.items.filter(it => it.visible); }

    toolbarClick(name: string): void {
        if (name === 'toggle') {
            this.expanded = !this.expanded;
        } else {
            const item = this.items.mustFind(it => it.name === name);
            if (item.disabled || item.isSeparator()) return;

            const selected = this.items.find(it => it.selected);
            if (selected) selected.selected = false;
            
            item.selected = true;
            this.itemClicked.emit(name);
        }
    }

    onKeyUpItem(event: KeyboardEvent, name: string) {
        if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
            this.toolbarClick(name);
        }
    }

    @Input() set sidePanelVisible(value: boolean) {
        if (!value) {
            const item = this.items.find(it => it.selected);
            if (item) item.selected = false;
        }
    }
}