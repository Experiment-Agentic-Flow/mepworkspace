import { TestBed } from '@angular/core/testing';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import {
  ViewState,
  ViewConditionInfo,
  ViewSortInfo,
  FilterModel,
  EditingViewSortInfo,
} from '@hcworkspace/ecui/ui-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';

import { EstimateItem } from '../../../..';
import { ChipHelper } from './ChipHelper';

describe('ChipHelper', () => {
  let chipHelper: ChipHelper;

  beforeEach(() => {
    chipHelper = new ChipHelper(TestBed.inject(ViewState));
  });

  describe('dropChip', () => {
    it('should reorder chips and update viewState sorts when dropped', () => {
      const sorts = [
        new ViewSortInfo(EstimateItem.typeId, 'code', 'Code', DataType.String),
        new ViewSortInfo(EstimateItem.typeId, 'description', 'Description', DataType.String),
      ];

      chipHelper.allViewSortInfo = sorts;
      const sort0 = EditingViewSortInfo.fromViewSortInfo(sorts[0]);
      const sort1 = EditingViewSortInfo.fromViewSortInfo(sorts[1]);
      chipHelper.chipItems.push(sort0);
      chipHelper.chipItems.push(sort1);

      chipHelper.dropChip({ previousIndex: 0, currentIndex: 1 } as CdkDragDrop<EditingViewSortInfo[]>);

      expect(chipHelper.chipItems.length).toBe(2);
      expect(chipHelper.chipItems.indexOf(sort0)).toBe(1);
      expect(chipHelper.chipItems.indexOf(sort1)).toBe(0);

      const viewState = TestBed.inject(ViewState);
      expect(viewState.sorts[0].fieldName).toBe('description');
      expect(viewState.sorts[1].fieldName).toBe('code');
    });
  });

  describe('dropChipFilter', () => {
    it('should reorder filter chips and update viewState conditions when dropped', () => {
      const conditions = [
        new ViewConditionInfo(EstimateItem.typeId, 'code', 'Code', DataType.String),
        new ViewConditionInfo(EstimateItem.typeId, 'description', 'Description', DataType.String),
      ];

      chipHelper.updateViewConditionInfo(conditions);

      conditions[0].booleanOr = true;
      chipHelper.updateViewConditionInfo(conditions);

      const filter1 = FilterModel.fromInfo(conditions[0]);
      const filter2 = FilterModel.fromInfo(conditions[1]);
      chipHelper.chipItemsFilter.push(filter1);
      chipHelper.chipItemsFilter.push(filter2);

      chipHelper.dropChipFilter({ previousIndex: 0, currentIndex: 1 } as CdkDragDrop<FilterModel[]>);

      expect(chipHelper.chipItemsFilter.length).toBe(2);
      expect(chipHelper.chipItemsFilter.indexOf(filter1)).toBe(1);
      expect(chipHelper.chipItemsFilter.indexOf(filter2)).toBe(0);

      const viewState = TestBed.inject(ViewState);
      expect(viewState.conditions[0].fieldName).toBe('description');
      expect(viewState.conditions[1].fieldName).toBe('code');
    });
  });

  describe('resetSorts', () => {
    it('should reset chip items and populate all view sort info from viewState when resetSorts is called', () => {
      const sorts = [
        new ViewSortInfo(EstimateItem.typeId, 'code', 'Code', DataType.String),
        new ViewSortInfo(EstimateItem.typeId, 'description', 'Description', DataType.String),
      ];

      const viewState = new ViewState();
      viewState.sorts = sorts;
      const ch = new ChipHelper(viewState);

      expect(ch.allViewSortInfo.length).toBe(0);
      expect(ch.chipItems.length).toBe(0);

      ch.resetSorts();

      const expectedSort0 = EditingViewSortInfo.fromViewSortInfo(sorts[0]);
      const expectedSort1 = EditingViewSortInfo.fromViewSortInfo(sorts[1]);

      expect(ch.allViewSortInfo).toEqual(sorts);
      expect(ch.chipItems.length).toBe(2);
      expect(ch.chipItems[0]).toEqual(expectedSort0);
      expect(ch.chipItems[1]).toEqual(expectedSort1);
    });
  });
});
