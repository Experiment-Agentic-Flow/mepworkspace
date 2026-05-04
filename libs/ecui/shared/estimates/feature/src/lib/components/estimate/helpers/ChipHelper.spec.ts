import { TestBed } from '@angular/core/testing';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { ViewState, ViewConditionInfo, ViewSortInfo, FilterModel, EditingViewSortInfo, ViewInfo } from '@hcworkspace/ecui/ui-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';

import { EstimateItem } from '../../../..';
import { ChipHelper } from './ChipHelper';

describe('ChipHelper', () => {
  let chipHelper: ChipHelper;

  beforeEach(() => {
    chipHelper = new ChipHelper(TestBed.inject(ViewState));
  });

  describe('dropChip', () => {
    it('should reorder chips when dropped', () => {
      const sorts = [
        new ViewSortInfo(EstimateItem.typeId, 'code', 'Code', DataType.String),
        new ViewSortInfo(EstimateItem.typeId, 'description', 'Description', DataType.String)
      ];

      chipHelper.allViewSortInfo = sorts;
      const sort = EditingViewSortInfo.fromViewSortInfo(sorts[0]);
      chipHelper.chipItems.push(sort);
      chipHelper.chipItems.push(EditingViewSortInfo.fromViewSortInfo(sorts[1]));

      chipHelper.dropChip({ previousIndex: 0, currentIndex: 1 } as CdkDragDrop<EditingViewSortInfo[]>);
      expect(chipHelper.chipItems.indexOf(sort)).toBe(1);
    });
  });

  describe('dropChipFilter', () => {
    it('should reorder filter chips when dropped', () => {
      const conditions = [
        new ViewConditionInfo(EstimateItem.typeId, 'code', 'Code', DataType.String),
        new ViewConditionInfo(EstimateItem.typeId, 'description', 'Description', DataType.String)
      ];

      chipHelper.updateViewConditionInfo(conditions);

      conditions[0].booleanOr = true;
      chipHelper.updateViewConditionInfo(conditions);

      const filter1 = FilterModel.fromInfo(conditions[0]);
      chipHelper.chipItemsFilter.push(filter1);
      chipHelper.chipItemsFilter.push(FilterModel.fromInfo(conditions[1]));

      chipHelper.dropChipFilter({ previousIndex: 0, currentIndex: 1 } as CdkDragDrop<FilterModel[]>);
      expect(chipHelper.chipItemsFilter.indexOf(filter1)).toBe(1);
    });
  });

  describe('resetSorts', () => {
    it('should reset the chip items and view sort info chip', () => {
      const sorts = [
        new ViewSortInfo(EstimateItem.typeId, 'code', 'Code', DataType.String),
        new ViewSortInfo(EstimateItem.typeId, 'description', 'Description', DataType.String)
      ];
      let viewInfo = new ViewInfo();
      viewInfo.id = 'wt-code';
      viewInfo.name = 'new wbs view';
      viewInfo.sorts = sorts;

      let viewState = new ViewState();
      viewState.sorts = sorts;
      let ch = new ChipHelper(viewState);

      expect(ch.allViewSortInfo.length).toBe(0);
      expect(ch.chipItems.length).toBe(0);

      ch.resetSorts();

      let expectedEditingViewSortInfo = EditingViewSortInfo.fromViewSortInfo(sorts[0]);

      expect(ch.allViewSortInfo).toEqual(sorts);
      expect(ch.chipItems[0]).toEqual(expectedEditingViewSortInfo);
    });
  });
});
