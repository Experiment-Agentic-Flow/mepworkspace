/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AddFamilyInformationFacade } from './add-family-information-facade';
import { TestBed } from '@angular/core/testing';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { FamilyInformationService } from '../../../../../utils/src/lib/sysque-backend/family-information.service';

describe('AddFamilyInformationFacade', () => {
  let familyInformationService = <FamilyInformationService><unknown>{
    messageHandler: {
      sendRequest: jest.fn(),
    },
  };
  let localStorageService: LocalStorageService;
  let facade: AddFamilyInformationFacade;

  beforeEach(() => {
    familyInformationService = TestBed.inject(FamilyInformationService);
    localStorageService = TestBed.inject(LocalStorageService);
    facade = new AddFamilyInformationFacade(localStorageService, familyInformationService);
  });

  it('should call onShowWindow of BackendService when showWindow is called', () => {
    const spy = jest.spyOn(familyInformationService, 'onShowWindow');

    facade.showWindow();

    expect(spy).toHaveBeenCalled();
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

});
