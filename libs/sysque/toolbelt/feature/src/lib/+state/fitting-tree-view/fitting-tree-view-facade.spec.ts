/*
 * Copyright © 2023 Trimble Inc. All rights reserved.
 */

import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { FittingTreeViewFacade } from './fitting-tree-view-facade';
import {
  GetResultInformationFromTreeViewFolder,
  UpdateTreeViewNodeOnExpansionChanged,
} from './fitting-tree-view-actions';
import { ADD_FITTING_TAB_FACADE_TOKEN } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/add-fitting-tab-facade-interface';
import { of } from 'rxjs';
import { selectUpdatedTreeViewItem } from './fitting-tree-view-selector';
import { FittingTreeView } from '../../models/fitting-tree-view-vm';

describe('FittingTreeViewFacade', () => {
  let store: MockStore;
  let facade: FittingTreeViewFacade;
  let addFittingTabFacade = {
    notifySelectorChange: { next: jest.fn().mockReturnValue('treeView') },
    addFittingTabFacade: { notifySelectorChange: { next: jest.fn().mockReturnValue('treeView') } },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        FittingTreeViewFacade,
        provideMockStore(),
        { provide: ADD_FITTING_TAB_FACADE_TOKEN, useValue: addFittingTabFacade },
      ],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(FittingTreeViewFacade);
    store.dispatch = jest.fn();
  });

  it('should dispatch GetResultInformationFromTreeViewFolder action when GetResultInformationFromTreeViewFolder is called', () => {
    const validItems = [
      /* your valid items here */
    ];
    facade.getResultInformationFromTreeViewFolder(validItems);
    expect(store.dispatch).toHaveBeenCalledWith(GetResultInformationFromTreeViewFolder({ treeViewItems: validItems }));
  });

  it('should dispatch UpdateTreeViewNodeOnExpansionChanged action and select selectUpdatedTreeViewItem when updateTreeViewNodeOnExpansionChanged is called', (done) => {
    const itemData = new FittingTreeView();
    const updatedTreeViewItem = {
      /* your updated tree view item here */
    };

    addFittingTabFacade.addFittingTabFacade.notifySelectorChange.next = jest.fn().mockReturnValue('treeView');
    store.dispatch = jest.fn();
    store.select = jest.fn().mockReturnValue(of(updatedTreeViewItem));

    facade.updateTreeViewNodeOnExpansionChanged(itemData).subscribe((result) => {
      expect(store.dispatch).toHaveBeenCalledWith(UpdateTreeViewNodeOnExpansionChanged({ treeViewItem: itemData }));
      expect(store.select).toHaveBeenCalledWith(selectUpdatedTreeViewItem);
      expect(result).toEqual(updatedTreeViewItem);
      done();
    });
  });
});
