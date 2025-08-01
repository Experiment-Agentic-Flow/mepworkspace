import { Component, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { BsComponentModalComponent, DropdownItem } from '@hcworkspace/ecui/ui-common';
import { TranslocoService } from '@jsverse/transloco';
import { FieldPath, FieldUtils, TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { WbsLoadSaveService, WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { ContentTreeItem } from "@hcworkspace/ecui/shared/components";
import { WbsHierarchy } from "../../../data/WbsHierarchy";
import { WbsType } from "../../../data/WbsType";
import { WbsItem } from "../../../data/WbsItem";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

@Component({
  selector: "twineworkspace-alternate",
    templateUrl: "./alternate.component.html",
  standalone: false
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

    constructor(
      private translation: TranslocoService,
      private readonly wbsLoadSave: WbsLoadSaveService) {

      this.wbsLoadSave.wbsItemUpdated$.pipe(takeUntilDestroyed()).subscribe(update => {
        if (update) {
          // if one of the wbsitems used by this alternate have changed, reload
          if (this.selectedWbsHierarchyId) {
            const wbsHierarchy = this.wbsHierarchiesPlusEmpty.firstOrDefault(wh => wh.id === this.selectedWbsHierarchyId);         
            if (wbsHierarchy && wbsHierarchy.isMyIdOrTypeId(update.wbsItem.wbsType.id)) {
              const wbsType = wbsHierarchy.wbsTypes.firstOrDefault(wt => wt.id === update.wbsItem.wbsType.id);
              if (wbsType) {
                const wbsItem = wbsType.wbsItems.getById(update.wbsItem.id)
                if (wbsItem) {
                  update.patch.items.forEach(patchItem => FieldUtils.applyJsonPatch(wbsItem, patchItem));
                }
              }
              
              // TODO: it might be nice to figure out what changed and not just rebuild the whole tree, but 
              // for now just clear and rebuild
              this.ctItems.clear();
              this.buildTree(wbsHierarchy.wbsTypes);
            }
          }
        }
      });        
        
      this.wbsLoadSave.wbsHierarchyUpdated$.pipe(takeUntilDestroyed()).subscribe(update => {
        if (update) {
          if (this.selectedWbsHierarchyId) {
            const patchName = update.patch.getReplacePatchItemByFieldName(WbsHierarchy.nameof("name"));
            if (patchName) {
              const wbsHierarchy = this.wbsHierarchiesPlusEmpty.firstOrDefault(wh => wh.id == update.wbsHierarchy.id);         
              if (wbsHierarchy) {
                wbsHierarchy.name = patchName.value;
                this.alternateHierarchyName = wbsHierarchy.name;
              }
            }
          }
        }
      });   

      this.wbsLoadSave.wbsTypeUpdated$.pipe(takeUntilDestroyed()).subscribe(update => {
          if (update) {
            if (this.selectedWbsHierarchyId) {
              const patchName = update.patch.getReplacePatchItemByFieldName(WbsType.nameof("name"));
              if (patchName) {
                const wbsHierarchy = this.wbsHierarchiesPlusEmpty.firstOrDefault(wh => wh.isMyIdOrTypeId(update.wbsType.id));         
                if (wbsHierarchy) {
                  const wbsType = wbsHierarchy.wbsTypes.firstOrDefault(wt => wt.id === update.wbsType.id);
                  if (wbsType) {
                    wbsType.name = patchName.value;
                  }
                }
              }
            }
          }
        });        

      this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
      this.languageChanged();
    }

    private languageChanged() {
        this.baseEstimateLabel = this.translation.translate("estimates.estimate.alternate.baseEstimateName");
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
        } 
        else if (this.selectedWbsHierarchyId.length) {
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

    private hiersLength = 0;

    // TODO: Customization for only leaves have cb/rb
    private buildTree(hiers: WbsType[]) {
        if (hiers && hiers.length > 0) {
            let wbsItems = hiers[0].wbsItems.getAll();
            this.hiersLength = hiers.length;
            
            // move the Base Estimate to the top
            const baseEstimateWbsItem = wbsItems.firstOrDefault(wi => wi.isUnassignedWbsItem);
            if (baseEstimateWbsItem) {
              wbsItems = [...wbsItems];
              wbsItems.remove(baseEstimateWbsItem);
              wbsItems.splice(0, 0, baseEstimateWbsItem);
            }

            wbsItems.forEach(wbs => {
                const wbsType = wbs.wbsType;
                const item = new ContentTreeItem(wbs.id, this.getContentLabel(wbs));
                // For non-leaves, default isChecked to false and later on, let getIntersect update it
                item.isChecked = wbsType.isLowestLevel ? wbs.isAlternateActive : false;
                this.ctItems.push(item);
                
                if ( ! wbs.isUnassignedWbsItem) {
                  this.getChildren(item, wbs, 1, hiers);
                  // Remove incomplete item
                  if (this.itemHasIncompletePath(item)) {
                    this.ctItems.remove(item);
                  }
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
        children.forEach(childWbs => {
            const wbsType = childWbs.wbsType;
            const childItem = new ContentTreeItem(childWbs.id, this.getContentLabel(childWbs));
            childItem.isChecked = wbsType.isLowestLevel ? wbs.isAlternateActive : false;
            item.addChild(childItem);

            this.getChildren(childItem, childWbs, level + 1, hier);
            this.loadActivateFromWbsItem(childWbs, childItem);
            if (this.itemHasIncompletePath(childItem)) {
              item.children.remove(childItem);
            }
        });
    }

    // item is incomplete if it has no children and is a non-leaf node
    private itemHasIncompletePath(item: ContentTreeItem): boolean {
      return item.children.length == 0 && item.level < this.hiersLength - 1;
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