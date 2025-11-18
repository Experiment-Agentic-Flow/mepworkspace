import { Component, Input, Output, EventEmitter } from "@angular/core"
import { KeyboardEventKey } from "../common/keyboard";
import { NgFor, NgIf, NgClass } from "@angular/common";

// A simple tabs control since our subscription of Wijmo doesn't have TabsPanel (but 5.20181.462 does); can be replaced by any better one.
// It's based on https://blog.thoughtram.io/angular/2015/04/09/developing-a-tabs-component-in-angular-2.html
// Styled from http://demos.wijmo.com/5/Angular2/TabPanelIntro/TabPanelIntro/
@Component({
    selector: 'twn-tabs, tabs',
    templateUrl: './tabs.component.html',
    styleUrls: [
        "./tabs.component.css"
    ],
    imports: [NgFor, NgIf, NgClass]
})
export class TabsComponent {
    @Input() tabWidth: string;
    @Input() linePadding: string;
    @Input() backgroundColor: string;
    @Input()
    set reselectTab(value: boolean) {
        if (value && this.tabs.length > 0) {
            this.selectTab(this.tabs[0])
        }
    }

    @Input() set forceTabActive(value: number | undefined) {
        if (typeof value === "number" && value >= 0 && value < this.tabs.length) {
            this.selectTab(this.tabs[value])
        }
    }
    @Input() dataTestField: string;

    tabs: TabComponent[] = [];

    selectTab(tab: TabComponent) {
        if (!tab || tab.disabled)
            return;

        this.tabs.forEach((tab) => {
            tab.active = false;
            tab.hilite = false;
        });
        
        tab.active = true;
    }

    addTab(tab: TabComponent) {
        if (this.tabs.length === 0) {
            tab.active = true;
        }
        this.tabs.push(tab);
    }

    get width(){
        return this.tabWidth? this.tabWidth : `calc(100%/${this.tabs.length})`;
    }

    onKeyDownTab(event: KeyboardEvent) {
        switch (event.key) {
            case KeyboardEventKey.Tab:
                const activeTab = this.tabs.mustFind(tab => tab.active);
                activeTab.onTabKeyDown(event);
                break;
            case KeyboardEventKey.ArrowLeft:
            case KeyboardEventKey.ArrowRight:
                let pos = this.tabs.findIndex(tab => tab.active);
                if (event.key === KeyboardEventKey.ArrowRight) {
                    while (true) {
                        pos += 1;
                        if (pos === this.tabs.length) pos = 0;
                        if (!this.tabs[pos].disabled) break;
                    }
                } else {
                    while (true) {
                        pos -= 1;
                        if (pos === -1) pos = this.tabs.length - 1;
                        if (!this.tabs[pos].disabled) break;
                    }
                }
                document.getElementById(this.tabs[pos].id).focus();
                break;
        }
    }
}

@Component({
    selector: 'twn-tab, tab',
    template: `
    <div [hidden]="!active" id="{{id}}-inner">
      <ng-content></ng-content>
    </div>
  `
})
export class TabComponent {
    @Input() id: string;
    @Input() datatestfield: string;
    @Input() disabled = false;
    @Input() visible = true;
    @Input() icon: string;
    @Input() tabTitle: string;
    @Input() rightIcon: string;
    @Input() isTrimbleIcon = false;
    @Input() iconSize: string;
    @Output() tabSelected = new EventEmitter<string>();

    hilite = false;

    get active(): boolean {
        return this._active;
    }
    set active(data: boolean) {
        this._active = data;
        if (this._active) {
            this.tabSelected.emit(this.id);
        }
    }

    constructor(tabs: TabsComponent) {
        tabs.addTab(this);
    }

    onTabKeyDown(event: KeyboardEvent) {
        const elem = document.getElementById(this.id + '-inner');
        if (elem) {
            var descendants = elem.querySelectorAll('input:not([hidden]):not([readonly]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable=true]');
        
            if (descendants.length > 0) {
                event.preventDefault();
                const child = descendants[!event.shiftKey? 0 : (descendants.length - 1)];
                (<HTMLElement>child).focus();
            }
        }
    }

    private _active = false;
}