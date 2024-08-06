/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { FittingTreeView } from '../../models/fitting-tree-view-vm';
import { TestBed } from '@angular/core/testing';
import { AddFittingModeFacade } from './add-fitting-mode-facade';
import { FittingTreeViewService } from '../../../../../utils/src/lib/fitting-tree-view.service';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';

describe('AddFittingModeFacade', () => {
  let facade: AddFittingModeFacade;
  let fittingTreeViewServiceMock: any;
  fittingTreeViewServiceMock = {
    fittingTreeView$: of(new FittingTreeView()) as any,
  };
  let localStorageService = <LocalStorageService>(<unknown>{
    localStorageUpdate$: of('test'),
    getStorage: jest.fn().mockReturnValue('testValue'),
    updateStorage: jest.fn().mockReturnValue('testValue'),
  });

  beforeEach(() => {
    if (!(window as any).DotNetRequest) {
      (window as any).DotNetRequest = function (message: any) {
        console.log('Mock DotNetRequest handler called with message:', message);
      };
    }
    
    TestBed.configureTestingModule({
      providers: [
        AddFittingModeFacade,
        { provide: FittingTreeViewService, useValue: fittingTreeViewServiceMock },
        { provide: LocalStorageService, useValue: localStorageService },
      ],
    });

    facade = TestBed.inject(AddFittingModeFacade);
  });

  it('should return fittingTreeViewService.fittingTreeView$ when getFittingTreeViewInstance is called', () => {
    facade.getFittingTreeViewInstance().subscribe((result) => {
      expect(result).toEqual(new FittingTreeView());
    });
  });

  it('should return getTreeViewItem result when getTreeViewItem is called', () => {
    const treeViewItem = {
      id: 'test',
      text: 'test',
      items: [] as FittingTreeView[],
    } as FittingTreeView;
    const treeViewDatasource = [treeViewItem] as FittingTreeView[];
    const itemFolderPath = 'test';
    const result = facade.getTreeViewItem(treeViewDatasource, itemFolderPath);
    expect(result).toEqual(treeViewItem);
  });

  it('should update storage on updateStorage call', () => {
    const key = 'testKey';
    const value = 'testValue';
    const updateStorageSpy = jest.spyOn(facade.localStorageService, 'updateStorage');

    facade.updateLocalStorage(key, value);

    expect(updateStorageSpy).toHaveBeenCalledWith('testKey', value);
    expect(updateStorageSpy).toHaveBeenCalledWith('testKey', value);
  });
});
