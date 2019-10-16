import { Component, Input, Output, EventEmitter } from "@angular/core"

// A simple tabs control since our subscription of Wijmo doesn't have TabsPanel (but 5.20181.462 does); can be replaced by any better one.
// It's based on https://blog.thoughtram.io/angular/2015/04/09/developing-a-tabs-component-in-angular-2.html
// Styled from http://demos.wijmo.com/5/Angular2/TabPanelIntro/TabPanelIntro/
@Component({
    selector: 'twn-tabs, tabs',
    templateUrl: './TabsComponent.html',
    styleUrls: [
        "./TabsComponent.css"
    ]
})
export class TabsComponent {
    @Input() tabWidth: string;
    @Input() linePadding: string;

    @Input()
    set reselectTab(value: boolean) {
        if (value && this.tabs.length > 0) {
            this.selectTab(this.tabs[0])
        }
    }

    tabs: TabComponent[] = [];

    selectTab(tab: TabComponent) {
        if (tab.disabled)
            return;

        this.tabs.forEach((tab) => {
            tab.active = false;
        });
        tab.active = true;
    }

    addTab(tab: TabComponent) {
        if (this.tabs.length === 0) {
            tab.active = true;
        }
        this.tabs.push(tab);
    }
}

@Component({
    selector: 'twn-tab, tab',
    template: `
    <div [hidden]="!active">
      <ng-content></ng-content>
    </div>
  `
})
export class TabComponent {
    @Input() id: string;
    @Input() disabled = false;
    @Input() icon: string;
    @Input() tabTitle: string;
    @Output() onSelectTab = new EventEmitter();

    get active(): boolean {
        return this._active;
    }

    set active(data: boolean) {
        this._active = data;
        if (this._active) {
            this.onSelectTab.emit(1);
        }
    }

    constructor(tabs: TabsComponent) {
        tabs.addTab(this);
    }

    private _active = false;
}
