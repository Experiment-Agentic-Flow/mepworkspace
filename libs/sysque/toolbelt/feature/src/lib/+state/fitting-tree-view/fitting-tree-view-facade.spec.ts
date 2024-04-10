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
import { BehaviorSubject, of } from 'rxjs';
import { selectUpdatedTreeViewItem } from './fitting-tree-view-selector';
import { FittingTreeView } from '../../models/fitting-tree-view-vm';
import { FittingTreeViewService } from '../../../../../../toolbelt/utils/src/lib/fitting-tree-view.service';
import { FittingTreeViewComponent } from '../../components/add-fitting-tab/fitting-tree-view/fitting-tree-view.component';

describe('FittingTreeViewFacade', () => {
  let store: MockStore;
  let facade: FittingTreeViewFacade;
  let addFittingTabFacade = {
    notifySelectorChange: { next: jest.fn().mockReturnValue('treeView') },
    addFittingTabFacade: { notifySelectorChange: { next: jest.fn().mockReturnValue('treeView') } },
  };
  let fittingTreeViewServiceMock: any;
  fittingTreeViewServiceMock = { 
    setFittingTreeViewInstance: jest.fn(),
    fittingTreeView$: of(new FittingTreeView()) as any
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        FittingTreeViewFacade,
        provideMockStore(),
        { provide: ADD_FITTING_TAB_FACADE_TOKEN, useValue: addFittingTabFacade },
        { provide: FittingTreeViewService, useValue: fittingTreeViewServiceMock }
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
    facade.setFittingTreeViewInstance = jest.fn();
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
    facade.setFittingTreeViewInstance = jest.fn();
    facade.updateTreeViewNodeOnExpansionChanged(itemData).subscribe((result) => {
      expect(store.dispatch).toHaveBeenCalledWith(UpdateTreeViewNodeOnExpansionChanged({ treeViewItem: itemData }));
      expect(store.select).toHaveBeenCalledWith(selectUpdatedTreeViewItem);
      expect(result).toEqual(updatedTreeViewItem);
      done();
    });
  });

  it('should select selectTreeViewItems when getTreeViewItems is called', () => {
    const selectTreeViewItems = {};
    store.select = jest.fn().mockReturnValue(of(selectTreeViewItems));
    facade.getTreeViewItems().subscribe((result) => {
      expect(result).toEqual(selectTreeViewItems);
    });
  });

  it('should call notifySelectorChange.next when updateSelectorForResult is called', () => {
    addFittingTabFacade.notifySelectorChange.next = jest.fn().mockReturnValue('treeView');
    facade.updateSelectorForResult();
    expect(addFittingTabFacade.notifySelectorChange.next).toHaveBeenCalled();
  });

  it('should return localStorageUpdate$ when getLocalStorageUpdate is called', () => {
    const localStorageUpdate = new BehaviorSubject<string>('');
    fittingTreeViewServiceMock.localStorageUpdate$ = localStorageUpdate;
    const result = facade.getLocalStorageUpdate();
    expect(result).toEqual(localStorageUpdate);
  });

  it('should call setFittingTreeViewInstance when setFittingTreeViewInstance is called', () => {
    const fittingTreeView = new FittingTreeViewComponent(this); 
    facade.setFittingTreeViewInstance(fittingTreeView);
    expect(fittingTreeViewServiceMock.setFittingTreeViewInstance).toHaveBeenCalledWith(fittingTreeView);
  });

});
