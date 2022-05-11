import { Component, Input, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { ChangeHelper } from '@hcworkspace/ecui/utils-common';
import { TabsComponent } from '../tabs/tabs.component';

@Component({
    selector: 'twineworkspace-change-history',
    templateUrl: './change-history.component.html',
    styleUrls: ['./change-history.component.css'],
})
export class ChangeHistoryComponent {
    @ViewChild('tabsComp') tabsComp: TabsComponent;
    @Input() changeHelper: ChangeHelper;

    ngOnInit() {
        this.sub = this.changeHelper.viewChanged.subscribe((data: boolean[]) => {
            if (this.tabsComp) {
                for (let i = 0; i < data.length; i++) {
                    this.tabsComp.tabs[i].visible = data[i];
                }
            }
            this.checkTabs();
        });
    }

    ngAfterViewInit() {
        this.checkTabs();
    }

    ngOnDestroy() {
        if (this.sub) {
            this.sub.unsubscribe();
            this.sub = undefined;
        }
    }

    private checkTabs() {
        if (this.tabsComp) {
            const visTabs = this.tabsComp.tabs.filter(tab => tab.visible);
            if (visTabs.length && !visTabs.any(tab => tab.active)) {
                this.tabsComp.selectTab(visTabs[0]);
            }
        }
    }

    private sub: Subscription;
}