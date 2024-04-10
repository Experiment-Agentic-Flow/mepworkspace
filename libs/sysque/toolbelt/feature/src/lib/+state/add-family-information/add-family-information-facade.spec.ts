/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AddFamilyInformationFacade } from './add-family-information-facade';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { TestBed } from '@angular/core/testing';

describe('AddFamilyInformationFacade', () => {
    let backendService = <BackendService><unknown>{
        messageHandler: {
          sendRequest: jest.fn(),
        },
      };
  let facade: AddFamilyInformationFacade;

  beforeEach(() => {
    backendService = TestBed.inject(BackendService);
    facade = new AddFamilyInformationFacade(backendService);
  });

  it('should call onShowWindow of BackendService when showWindow is called', () => {
    const spy = jest.spyOn(backendService, 'onShowWindow');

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

});
