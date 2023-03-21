// Remember to add DragDropModule to your module
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { FilterModel, ViewState, ViewConditionInfo, ViewSortInfo, EditingViewSortInfo } from '@hcworkspace/ecui/ui-common';

// Helper to manage an estimate's chips
export class ChipHelper {
    chipItems: EditingViewSortInfo[] = [];
    chipItemsFilter: FilterModel[] = [];
    get isChipRow(): boolean {
      return this.chipItems.length > 0 || this.chipItemsFilter.length > 0;
    }
    allViewSortInfo: ViewSortInfo[] = [];
    allViewConditonInfo: ViewConditionInfo[] = [];
    deleteSortedChip: EditingViewSortInfo;
    // View filter
    deleteConditionChip: FilterModel;

    constructor(private viewState: ViewState) {}

    changeView() {
        //On View changes, the Sort/Group and Filter applied should be removed
        this.chipItems = [];
        this.chipItemsFilter = [];

        //assign the saved sort/group details for the selected view
        this.allViewSortInfo = this.viewState.sorts;
        this.allViewConditonInfo = this.viewState.conditions;

        //Added below changes to load Chips for default sort/group
        let viewSortInfoList = new EditingViewSortInfo();
        this.allViewSortInfo.map((x) => {
          viewSortInfoList = EditingViewSortInfo.fromViewSortInfo(x);
          this.displayViewSortInfoChip(viewSortInfoList);
        });

        this.allViewConditonInfo.map((x) => {
          if (!x.hidden) {
            const filterModel = FilterModel.fromInfo(x);
            this.displayViewConditionInfoChip(filterModel);
          }
        });
    }

    displayViewConditionInfoChip(filter: FilterModel) {
        // Allow filters of same name
        this.chipItemsFilter.push(filter);
    }

    displayViewSortInfoChip(viewSortInfo: EditingViewSortInfo) {
        if (this.chipItems.filter((item) => item.name === viewSortInfo.name).length === 0) {
          this.chipItems.push(viewSortInfo);
        }
    }

    //Event function get triggers whenever there is any change in Manage Sort/Grouping panel
    updateViewSortInfo(allViewSortInfo: ViewSortInfo[]) {
        this.allViewSortInfo = [...allViewSortInfo];
        this.viewState.sorts = this.allViewSortInfo;
    }

    updateViewConditionInfo(conditions: ViewConditionInfo[]) {
        this.allViewConditonInfo = [...conditions];
    
        // normally, booleanOr should just stick with the condition it is attached to, but
        // booleanOr cannot be in the first position, so if it is, correct it.  This could happen if the
        // second condition has boolenaOr set to true and the first chip is removed, or if you
        // reorder the chips
        // Commented out for MEPTW-3232
        /*if (this.allViewConditonInfo.length > 0 && this.allViewConditonInfo[0].booleanOr)
          this.allViewConditonInfo[0].booleanOr = false;*/
    
        this.viewState.conditions = this.allViewConditonInfo;
    }

    onRemoveChip(viewSortInfo: EditingViewSortInfo) {
        const index = this.chipItems.findIndex((fm) => fm.name === viewSortInfo.name);
        this.chipItems.removeAtIndex(index);
        this.deleteSortedChip = viewSortInfo;
        this.allViewSortInfo.remove(viewSortInfo.viewSortInfo);
        this.updateViewSortInfo(this.allViewSortInfo);
    }

    onRemoveChipFilter(filter: FilterModel) {
        // They may not fave ids, so find it by name and then remove by index
        const index = this.chipItemsFilter.findIndex((fm) => fm.name === filter.name);
        this.chipItemsFilter.removeAtIndex(index);
        this.deleteConditionChip = filter;
        this.allViewConditonInfo.remove(filter.condition);
    
        this.updateViewConditionInfo(this.allViewConditonInfo);
    }

    dropChip(event: CdkDragDrop<EditingViewSortInfo[]>) {
        moveItemInArray(this.chipItems, event.previousIndex, event.currentIndex);

        // Update
        const temp: ViewSortInfo[] = [];
        this.chipItems.forEach((item) => {
            const vm = this.allViewSortInfo.mustFind((vsi) => vsi.fieldName === item.viewSortInfo.fieldName);
            temp.push(vm);
        });
        this.updateViewSortInfo(temp);
    }

    dropChipFilter(event: CdkDragDrop<FilterModel[]>) {
        moveItemInArray(this.chipItemsFilter, event.previousIndex, event.currentIndex);
    
        // Update
        const temp: ViewConditionInfo[] = [];
        this.chipItemsFilter.forEach((item) => {
          const vm = this.allViewConditonInfo.mustFind((vci) => vci.fieldName === item.condition.fieldName);
          temp.push(vm);
        });
    
        this.updateViewConditionInfo(temp);
    }

    resetSorts() {
      this.chipItems.clear();
      this.allViewSortInfo = [...this.viewState.sorts];
      this.allViewSortInfo.forEach((vsi) => {
        const viewSortInfoList = EditingViewSortInfo.fromViewSortInfo(vsi);
        this.displayViewSortInfoChip(viewSortInfoList);
      });
    }

    resetConditions() {
        this.allViewConditonInfo = this.viewState.conditions;
    
        this.chipItemsFilter.clear();
        this.allViewConditonInfo.map((x) => {
          if (!x.hidden) {
            const filterModel = FilterModel.fromInfo(x);
            this.displayViewConditionInfoChip(filterModel);
          }
        });
    }
}