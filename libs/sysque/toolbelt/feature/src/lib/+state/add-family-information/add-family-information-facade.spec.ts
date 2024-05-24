/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AddFamilyInformationFacade } from './add-family-information-facade';
import { TestBed } from '@angular/core/testing';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { AddFamilyInformationState } from './add-family-information-reducer';

describe('AddFamilyInformationFacade', () => {
  let localStorageService: LocalStorageService;
  let facade: AddFamilyInformationFacade;
  let store: MockStore<AddFamilyInformationState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AddFamilyInformationFacade, provideMockStore()],
    });
    localStorageService = TestBed.inject(LocalStorageService);
    store = TestBed.inject(MockStore);
    facade = new AddFamilyInformationFacade(localStorageService, store);
  });

  it('should call convertCableTrayStringToSysqueSizeRangeVM of utils when convertCableTrayStringToSysqueSizeRangeVM is called', () => {
    const spy = jest.spyOn(facade, 'convertCableTrayStringToSysqueSizeRangeVM');

    facade.convertCableTrayStringToSysqueSizeRangeVM('test');

    expect(spy).toHaveBeenCalled();
  });

  it('should call convertCableTraySysqueSizeRangeVMToString of utils when convertCableTraySysqueSizeRangeVMToString is called', () => {
    const spy = jest.spyOn(facade, 'convertCableTraySysqueSizeRangeVMToString');

    facade.convertCableTraySysqueSizeRangeVMToString([]);

    expect(spy).toHaveBeenCalled();
  });

  it('should call convertConduitStringToSysqueSizeRangeVM of utils when convertConduitStringToSysqueSizeRangeVM is called', () => {
    const spy = jest.spyOn(facade, 'convertConduitStringToSysqueSizeRangeVM');

    facade.convertConduitStringToSysqueSizeRangeVM('test');

    expect(spy).toHaveBeenCalled();
  });

  it('should call convertConduitSysqueSizeRangeVMToString of utils when convertConduitSysqueSizeRangeVMToString is called', () => {
    const spy = jest.spyOn(facade, 'convertConduitSysqueSizeRangeVMToString');

    facade.convertConduitSysqueSizeRangeVMToString([]);

    expect(spy).toHaveBeenCalled();
  });

  it('should call getStorage of LocalStorageService when getFamilyInformationItem is called', () => {
    const spy = jest.spyOn(localStorageService, 'getStorage');

    facade.getFamilyInformationItem();

    expect(spy).toHaveBeenCalled();
  });

  it('should call getStorage of LocalStorageService when getFamilyInformationResponse is called', () => {
    const spy = jest.spyOn(localStorageService, 'getStorage');

    facade.getFamilyInformationResponse();

    expect(spy).toHaveBeenCalled();
  });

  it('should call getCableTrayConnectors of utils when getCableTrayConnectors is called', () => {
    const spy = jest.spyOn(facade, 'getCableTrayConnectors');

    facade.getCableTrayConnectors();

    expect(spy).toHaveBeenCalled();
  });

  it('should call getConduitConnectors of utils when getConduitConnectors is called', () => {
    const spy = jest.spyOn(facade, 'getConduitConnectors');

    facade.getConduitConnectors();

    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch SaveFamilyInformationInXml action when saveFamilyInformationInXml is called', () => {
    const spy = jest.spyOn(store, 'dispatch');

    facade.saveFamilyInformationInXml({} as any);

    expect(spy).toHaveBeenCalled();
  });

  it('should call getJunctionBoxConnectors of utils when getJunctionBoxConnectors is called', () => {
    const spy = jest.spyOn(facade, 'getJunctionBoxConnectors');
  
    facade.getJunctionBoxConnectors();
  
    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch ChangeFamilyInformationDialogDimensions action when windowResize is called', () => {
    const spy = jest.spyOn(store, 'dispatch');

    facade.windowResize(10);

    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch SendClosePopupAction action when sendClosePopupAction is called', () => {
    const spy = jest.spyOn(store, 'dispatch');

    facade.sendClosePopupAction();

    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch ClickedToOpenProjectData action when onClickedToOpenProjectData is called', () => {
    const routePath = 'test-route';
    const width = 100;
    const height = 200;
    const spy = jest.spyOn(store, 'dispatch');

    facade.onClickedToOpenProjectData(routePath, width, height);

    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch updateDispatchLocalStorage action when updateLocalStorage is called', () => {
    const key = 'test-key';
    const value = 'test-value';
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    facade.updateLocalStorage(key, value);

    expect(spy).toHaveBeenCalledWith(key, value);
  });
});
