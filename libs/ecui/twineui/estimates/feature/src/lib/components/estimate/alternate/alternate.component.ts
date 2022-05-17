import { Component, EventEmitter, Input, Output } from "@angular/core";
import { DropdownItem } from '@hcworkspace/ecui/ui-common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SystemwbsesFacade } from '@hcworkspace/ecui/cost-library/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { TranslationLanguageChanged, FieldUtils } from "@hcworkspace/ecui/utils-common";
import { WbsDto, WbsTypeClients, WbsTypeDto } from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { Estimate } from '../../../data/Estimate';
import { ContentTreeItem } from "libs/ecui/shared/components/src/content-tree/content-tree-item";

@Component({
    selector: "twineworkspace-alternate",
    templateUrl: "./alternate.component.html",
    styleUrls: ["./alternate.component.css"]
})
export class AlternateComponent {
    @Input() estimate: Estimate;
    @Output() updated = new EventEmitter<{fieldName: string, oldValue: any}>();
    @Output() createPanelView = new EventEmitter<{caller: string, wbsType: WbsTypeClients}>();

    alternateIds: string[] = [];  // Only 1 for now
    wbsTypes: WbsTypeDto[] = [];
    selectedWbsTypeId: string = '';
    addMenuItems: DropdownItem[] = [];

    ctItems: ContentTreeItem[] = [];

    private unsubscribe = new Subject<void>();
    private translationLanguageChanged: TranslationLanguageChanged;
    private firstWt: WbsTypeDto;

    constructor(
        private translation: TranslocoService,
        private systemWbsesFacade: SystemwbsesFacade
    ) {
        this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
        this.languageChanged();
    }

    private languageChanged() {
        this.addMenuItems.clear();
        let item = new DropdownItem(this.translation.translate('estimates.estimate.alternate.estimateLevel'));
        item.action = () => this.onOpenSidePanel(WbsTypeClients.estimate);
        this.addMenuItems.push(item);

        item = new DropdownItem(this.translation.translate('estimates.estimate.alternate.systemLevel'));
        item.action = () => this.onOpenSidePanel(WbsTypeClients.system);
        this.addMenuItems.push(item);
    }

    private onOpenSidePanel(wbsType: WbsTypeClients) {
        this.systemWbsesFacade.clearSelectedWbsTypes();
        this.createPanelView.emit({caller: 'alternate', wbsType});
    }

    ngOnInit() {
        this.systemWbsesFacade.allSystemWbses$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
            if (data) { 
                const alters = this.estimate.info.alternateWbsTypeIds;
                const allWbsTypes = 
                    data.filter(wt => (wt.wbsTypeClient === WbsTypeClients.system && wt.isOnline) || wt.clientId === this.estimate.id)
                    .sort((a, b) => FieldUtils.compareStrings(a.name, b.name));
                
                if (alters && alters.length > 0) {
                    const firstId = alters[0];
                    this.firstWt = allWbsTypes.firstOrDefault(wt => wt.id === firstId);
                    if (allWbsTypes.any(wt => wt.id === firstId)) {
                        this.alternateIds = [firstId];
                        this.selectedWbsTypeId = firstId;
                        this.systemWbsesFacade.selectWbsTypes(this.firstWt.rootWorkBreakDownTypeId);
                    } else {
                        this.updated.emit({fieldName: 'info.alternateWbsTypeIds', oldValue: []});
                    }
                }
                const blank = new WbsTypeDto();
                blank.id = '';
                blank.name = '';
                this.wbsTypes = [blank, ...allWbsTypes];
            }
        });
        // Call it anyway to get changes
        // TODO: Find a way to do it only when visible
        //this.systemWbsesFacade.loadAllSystemWbses();

        this.systemWbsesFacade.getSelectedWbsTypes$.pipe(takeUntil(this.unsubscribe)).subscribe(hier => this.buildTree(hier));
    }

    ngOnDestroy() {
        this.translationLanguageChanged.destroy();
        this.unsubscribe.next();
        this.unsubscribe.complete();
    }

    wbsTypeChanged(wid: string) {
        if (this.selectedWbsTypeId === wid) {
            // It'll be called twice due to duplicate events
            return;
        }
        this.selectedWbsTypeId = wid;

        const oldValue = this.estimate.info.alternateWbsTypeIds;
        if (wid.length) {
            this.alternateIds = [wid];
            this.estimate.info.alternateWbsTypeIds = [wid];
            this.firstWt = this.wbsTypes.find(wt => wt.id === wid);
            this.systemWbsesFacade.selectWbsTypes(this.firstWt.rootWorkBreakDownTypeId);
        } else {
            this.alternateIds = [];
            this.estimate.info.alternateWbsTypeIds = [];
        }
        this.updated.emit({fieldName: 'info.alternateWbsTypeIds', oldValue});
    }

    private buildTree(hier: WbsTypeDto[]) {
        this.ctItems.clear();
        if (hier && hier.length > 1) {
            hier[1].wbses.forEach(wbs => {
                const item = new ContentTreeItem(wbs.id, `${wbs.code} ${wbs.name}`);
                this.ctItems.push(item);
                this.getChildren(item, wbs, 2, hier);
            });
        }
    }

    private getChildren(item: ContentTreeItem, wbs: WbsDto, level: number, hier: WbsTypeDto[]) {
        if (level == hier.length) {
            return;
        };
        const wt = hier[level];
        const children = wt.wbses.filter(ws => ws.parentWorkBreakDownId === wbs.id);
        children.forEach(child => {
            const childItem = new ContentTreeItem(child.id, `${child.code} ${child.name}`);
            item.addChild(childItem);
            this.getChildren(childItem, child, level + 1, hier);
        });
    }
}