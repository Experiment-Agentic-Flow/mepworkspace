/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { FittingTreeView } from '../../models/fitting-tree-view-vm';
import { TestBed } from '@angular/core/testing';
import { AddFittingModeFacade } from './add-fitting-mode-facade';
import { FittingTreeViewService } from '../../../../../utils/src/lib/fitting-tree-view.service';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { DataInitializerService } from '../../../../../utils/src/lib/sysque-backend/data-initializer.service';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';

describe('AddFittingModeFacade', () => {
  let facade: AddFittingModeFacade;
  let fittingTreeViewServiceMock: any;
  fittingTreeViewServiceMock = {
    fittingTreeView$: of(new FittingTreeView()) as any,
  };
  let serviceMock: DataInitializerService;
  let localStorageService = <LocalStorageService>(<unknown>{
    localStorageUpdate$: of('test'),
    getStorage: jest.fn().mockReturnValue('testValue'),
    updateStorage: jest.fn().mockReturnValue('testValue'),
  });

  beforeEach(() => {
    serviceMock = {
      InitializeSystemInfo: jest.fn(),
      InitializeCategoryList: jest.fn(),
    } as unknown as DataInitializerService;
    TestBed.configureTestingModule({
      providers: [
        AddFittingModeFacade,
        { provide: FittingTreeViewService, useValue: fittingTreeViewServiceMock },
        { provide: LocalStorageService, useValue: localStorageService },
        { provide: DataInitializerService, useValue: serviceMock },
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

  it('should call InitializeSystemInfo and return an Observable of SystemInfo[]', (done) => {
    const mockSystemInfo: SystemInfo[] = [{ id: 1, name: 'System1' }] as unknown as SystemInfo[];
    const spy = jest.spyOn(serviceMock, 'InitializeSystemInfo').mockReturnValue(of(mockSystemInfo));

    facade.updateSystemList().subscribe((result) => {
      expect(result).toEqual(mockSystemInfo);
      expect(spy).toHaveBeenCalled();
      done();
    });
  });

  it('should call InitializeCategoryList with the correct systemName and return an Observable of TabDescription[]', (done) => {
    const systemName = 'System1';
    const mockCategories: TabDescription[] = [{ id: 1, name: 'Category1' }] as unknown as TabDescription[];
    const spy = jest.spyOn(serviceMock, 'InitializeCategoryList').mockReturnValue(of(mockCategories));

    facade.getCategories(systemName).subscribe((result) => {
      expect(result).toEqual(mockCategories);
      expect(serviceMock.InitializeCategoryList).toHaveBeenCalledWith(systemName);
      done();
    });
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
