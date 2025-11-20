import { Component, Input, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { ChangeHelper } from '@hcworkspace/ecui/utils-common';
import { TabsComponent, TabComponent } from '../tabs/tabs.component';
import { NgIf, NgFor } from '@angular/common';
import { ChangeFilterComponent } from './change-filter/change-filter.component';
import { WaitingTextComponent } from '../waiting-text/waiting-text.component';
import { ChangeHistoryRowComponent } from './change-history-row/change-history-row.component';

@Component({
    selector: 'twineworkspace-change-history',
    templateUrl: './change-history.component.html',
    styleUrls: ['./change-history.component.css'],
    imports: [NgIf, TabsComponent, NgFor, TabComponent, ChangeFilterComponent, WaitingTextComponent, ChangeHistoryRowComponent]
})
export class ChangeHistoryComponent {
    @ViewChild('tabsComp') tabsComp: TabsComponent;
    @Input() changeHelper: ChangeHelper;

    ngOnInit() {
        this.sub = this.changeHelper.viewChanged.subscribe((data: boolean[]) => {
            for (let i = 0; i < data.length; i++) {
                this.tabsComp.tabs[i].visible = data[i];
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
        const visTabs = this.tabsComp.tabs.filter(tab => tab.visible);
        if (visTabs.length && !visTabs.some(tab => tab.active)) {
            this.tabsComp.selectTab(visTabs[0]);
        }
    }

    private sub: Subscription;
}