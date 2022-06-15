import { Component, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { BsComponentModalComponent, DropdownItem } from '@hcworkspace/ecui/ui-common';
import { TranslocoService } from '@ngneat/transloco';
import { TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { WbsTypeClients } from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { ContentTreeItem } from "libs/ecui/shared/components/src/content-tree/content-tree-item";
import { WbsHierarchy } from "../../../data/WbsHierarchy";
import { WbsType } from "../../../data/WbsType";
import { WbsItem } from "../../../data/WbsItem";

@Component({
    selector: "twineworkspace-alternate",
    templateUrl: "./alternate.component.html"
})
export class AlternateComponent {
    @ViewChild('changeTableModal') changeTableModal: BsComponentModalComponent;

    @Input() set wbsHierarchies(wbsHierarchies: WbsHierarchy[]) { 
      this.initFromWbsHierarchies(wbsHierarchies); 
    }
    @Input() set alternateWbsTypeIds(alternateWbsTypeIds: string[]) { 
      this.initFromAlternateTypeIds(alternateWbsTypeIds); 
    }
    
    @Output() alternateTypeIdsChanged = new EventEmitter<string[]>(); 
    @Output() createPanelView = new EventEmitter<{caller: string, wbsType: WbsTypeClients}>();
    @Output() activationChanged = new EventEmitter<{id: string, checked: boolean}[]>();
    @Output() openWbsItems = new EventEmitter<{wbsTypeId: string, caller: string}>();

    wbsHierarchiesPlusEmpty: WbsHierarchy[] = [];
    selectedWbsHierarchyId: string = '';
    addMenuItems: DropdownItem[] = [];
    ctItems: ContentTreeItem[] = [];
    alternateHierarchyName = "";

    get anAlternateIsSelected(): boolean {
      return !!this.selectedWbsHierarchyId;
    }

    private translationLanguageChanged: TranslationLanguageChanged;
    private baseEstimateLabel = "";

    constructor(private translation: TranslocoService) {
        this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
        this.languageChanged();
    }

    private languageChanged() {
        this.baseEstimateLabel = this.translation.translate("estimates.estimate.alternate.baseEstimate");
        this.addMenuItems.clear();

        let item = new DropdownItem(this.translation.translate('estimates.estimate.alternate.estimateLevel'));
        item.action = () => this.openSidePanel(WbsTypeClients.estimate);
        this.addMenuItems.push(item);

        item = new DropdownItem(this.translation.translate('estimates.estimate.alternate.systemLevel'));
        item.action = () => this.openSidePanel(WbsTypeClients.system);
        this.addMenuItems.push(item);
    }

    private openSidePanel(wbsType: WbsTypeClients) {
        this.createPanelView.emit({caller: 'alternate', wbsType});
    }

    private initFromWbsHierarchies(wbsHierarchies: WbsHierarchy[]) {
      this.wbsHierarchiesPlusEmpty = [this.blank, ...wbsHierarchies];
      this.initOnChanged();         
    } 
 
    private initFromAlternateTypeIds(alternateWbsTypeIds: string[]) { 
      const ids = alternateWbsTypeIds ?? []; 
      this.selectedWbsHierarchyId = "";
      if (ids.length) {
        this.selectedWbsHierarchyId = ids[0]; 
      }
      this.initOnChanged();         
    }

    // this is prepared to react to changes in either primary input 
    private initOnChanged() { 
        // firstOrDefault is sufficient because selectedWbsHierarchyId is either valid or empty string
        const wbsHierarchy = this.wbsHierarchiesPlusEmpty.firstOrDefault(wh => wh.id === this.selectedWbsHierarchyId);
        this.ctItems.clear();
        if (wbsHierarchy) {
          this.alternateHierarchyName = wbsHierarchy.name;
          this.buildTree(wbsHierarchy.wbsTypes);
        } else if (this.selectedWbsHierarchyId.length) {
          // Clear missing hierarchy. Don't delete this case
          this.selectedWbsHierarchyId = '';
        }
    }

    ngOnDestroy() {
        this.translationLanguageChanged.destroy();
    }

    selectedWbsHierarchyIdChanged(wid: string) {
        if (this.selectedWbsHierarchyId === wid) {
            // It'll be called twice due to duplicate events
            return;
        }
        this.selectedWbsHierarchyId = wid;
        this.initOnChanged();
        this.alternateTypeIdsChanged.emit(this.selectedWbsHierarchyId ? [this.selectedWbsHierarchyId] : []);
    }

    // TODO: Customization for only leaves have cb/rb
    private buildTree(hiers: WbsType[]) {
        if (hiers && hiers.length > 0) {
            const wbsItems = hiers[0].wbsItems.getAll();
            wbsItems.forEach(wbs => {
                const wbsType = wbs.wbsType as WbsType;
                const item = new ContentTreeItem(wbs.id, this.getContentLabel(wbs));
                // For non-leaves, default isChecked to false and later on, let getIntersect update it
                item.isChecked = wbsType.isLowestLevel ? wbs.isAlternateActive : false;
                this.ctItems.push(item);
                if ( ! wbs.isUnassignedWbsItem) {
                  this.getChildren(item, wbs, 1, hiers);
                }
                this.loadActivateFromWbsItem(wbs, item);
                if (wbs.isUnassignedWbsItem) {
                  const last = wbs.wbsType.wbsHierarchy.wbsTypes.last().unassignedWbsItem;
                  item.isChecked = last.isAlternateActive;
                }
            });
        }
    }

    private getChildren(item: ContentTreeItem, wbs: WbsItem, level: number, hier: WbsType[]) {
        if (level === hier.length) {
            return;
        };
        const children = wbs.getChildItems();
        children.forEach(child => {
            const wbsType = child.wbsType as WbsType;
            const childItem = new ContentTreeItem(child.id, this.getContentLabel(child));
            childItem.isChecked = wbsType.isLowestLevel ? wbs.isAlternateActive : false;
            item.addChild(childItem);
            this.getChildren(childItem, child, level + 1, hier);
            this.loadActivateFromWbsItem(child, childItem);
        });
    }

    // the WbsItems in the estimate already have isAlternateActive and isAlternateChildrenExclusive loaded
    private loadActivateFromWbsItem(wbsItem: WbsItem, item: ContentTreeItem) {
      // Apply it to my children, not me
      item.children.forEach(child => child.useCheckbox = !wbsItem.isAlternateChildrenExclusive);

      item.isChecked = item.children.length ? item.checkChecked() : wbsItem.isAlternateActive;
    }

    private getContentLabel(wbsItem: WbsItem): string {
      return wbsItem.isUnassignedWbsItem ? this.baseEstimateLabel : `${wbsItem.code} ${wbsItem.name}`;
    }

    // could just call emit from HTML, but that seems fragile and also can't set breakpoint
    onItemsChecked(event: {id: string, checked: boolean}[]) {
      this.activationChanged.emit(event);      
    }

    editTable() {
      this.openWbsItems.emit({wbsTypeId: this.selectedWbsHierarchyId, caller: 'alternate'});
    }

    changeTable() {
      this.changeTableModal.show();
    }

    get changeTableModalStyle(): { [key: string]: string } {
      const width = 428;
      const height = 284;
      return {
        width: width + 'px',
        left: 'calc(50% - ' + width / 2 + 'px)',
        height: height + 'px',
        top: 'calc(50% - ' + height / 2 + 'px)',
      };
    }

    closeChangeTableModal(wid: string) {
      this.changeTableModal.hide();
      if  (wid !== undefined) {
        this.selectedWbsHierarchyIdChanged(wid);
      }
    }

    private readonly blank = new WbsHierarchy("", "", "", ""); 
 }