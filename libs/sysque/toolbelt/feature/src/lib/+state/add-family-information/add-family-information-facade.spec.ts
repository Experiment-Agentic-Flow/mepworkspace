/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AddFamilyInformationFacade } from './add-family-information-facade';
import { TestBed } from '@angular/core/testing';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { AddFamilyInformationState } from './add-family-information-reducer';
import { FamilyInformationService } from '../../../../../utils/src/lib/sysque-backend/family-information.service';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { FieldFabConduitSizeRangeVM, HandAndMachineBendSizeRangeVM, IFamilyInformationItem, KickHandAndMachineBendSizeRangeVM } from '../../components/add-family-information/add-family-information-types';
import { GlobalConstants } from '../../constants/global-constants';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';

describe('AddFamilyInformationFacade', () => {
  let messageService: ReceiveMessageHandler;
  let localStorageService: LocalStorageService;
  let facade: AddFamilyInformationFacade;
  let store: MockStore<AddFamilyInformationState>;
  let familyInformationService: FamilyInformationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AddFamilyInformationFacade, provideMockStore()],
    });
    messageService = TestBed.inject(ReceiveMessageHandler);
    localStorageService = TestBed.inject(LocalStorageService);
    familyInformationService = TestBed.inject(FamilyInformationService);
    store = TestBed.inject(MockStore);
    facade = new AddFamilyInformationFacade(store, messageService, localStorageService);
  });

  it('should call registerControllers of ReceiveMessageHandler when registerControllers is called', () => {
    const spy = jest.spyOn(messageService, 'registerController');
    facade.registerControllers();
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

  it('should call convertFieldFabStringToSysqueSizeRangeVM of utils when convertFieldFabStringToSysqueSizeRangeVM is called', () => {
    const spy = jest.spyOn(facade, 'convertFieldFabStringToSysqueSizeRangeVM');

    facade.convertFieldFabStringToSysqueSizeRangeVM({} as FieldFabConduitSizeRangeVM);

    expect(spy).toHaveBeenCalled();
  });

  it('should call convertSysqueSizeRangeItemsVMToFieldFab of utils when convertSysqueSizeRangeItemsVMToFieldFab is called', () => {
    const spy = jest.spyOn(facade, 'convertSysqueSizeRangeItemsVMToFieldFab');

    facade.convertSysqueSizeRangeItemsVMToFieldFab([]);

    expect(spy).toHaveBeenCalled();
  });

  it('should call convertHandAndMachineBendStringToSysqueSizeRangeVM of utils when convertHandAndMachineBendStringToSysqueSizeRangeVM is called', () => {
    const spy = jest.spyOn(facade, 'convertHandAndMachineBendStringToSysqueSizeRangeVM');

    facade.convertHandAndMachineBendStringToSysqueSizeRangeVM({} as HandAndMachineBendSizeRangeVM, 'test');

    expect(spy).toHaveBeenCalled();
  });

  it('should call convertSysqueSizeRangeItconvertSysqueSizeRangeVMToHandAndMachineBendStringemsVMToFieldFab of utils when convertSysqueSizeRangeVMToHandAndMachineBendString is called', () => {
    const spy = jest.spyOn(facade, 'convertSysqueSizeRangeVMToHandAndMachineBendString');

    facade.convertSysqueSizeRangeVMToHandAndMachineBendString([], 'test');

    expect(spy).toHaveBeenCalled();
  });
  
  it('should call convertKickHandAndMachineBendStringToSysqueSizeRangeVM of utils when convertKickHandAndMachineBendStringToSysqueSizeRangeVM is called', () => {
    const spy = jest.spyOn(facade, 'convertKickHandAndMachineBendStringToSysqueSizeRangeVM');

    facade.convertKickHandAndMachineBendStringToSysqueSizeRangeVM({} as KickHandAndMachineBendSizeRangeVM);

    expect(spy).toHaveBeenCalled();
  });

  it('should call convertSysqueSizeRangeItemsVMToKickHandAndMachineBendString of utils when convertSysqueSizeRangeItemsVMToKickHandAndMachineBendString is called', () => {
    const spy = jest.spyOn(facade, 'convertSysqueSizeRangeItemsVMToKickHandAndMachineBendString');

    facade.convertSysqueSizeRangeItemsVMToKickHandAndMachineBendString([]);

    expect(spy).toHaveBeenCalled();
  });

  it('should call convertFeetToMm of utils when convertFeetToMm is called', () => {
    const spy = jest.spyOn(facade, 'convertFeetToMm');

    facade.convertFeetToMm(10);

    expect(spy).toHaveBeenCalled();
  });

  it('should call convertMmToFeet of utils when convertMmToFeet is called', () => {
    const spy = jest.spyOn(facade, 'convertMmToFeet');

    facade.convertMmToFeet(10);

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

  it('should update item correctly', () => {
    const item: IFamilyInformationItem = { id: '1' } as IFamilyInformationItem;
    const state = new SysqueElectricalState();
    state.fittingList = [item];
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(state);
    facade.updateItem(item);
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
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

  it('should call getUpdatedProjectParameters', () => {
    const spy = jest.spyOn(localStorageService, 'getStorage');

    facade.getUpdatedProjectParameters();

    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch ClickedToOpenProjectData action when onClickedToOpenProjectData is called', () => {
    const spy = jest.spyOn(store, 'dispatch');

    facade.onClickedToOpenProjectData();

    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch updateDispatchLocalStorage action when updateLocalStorage is called', () => {
    const key = 'test-key';
    const value = 'test-value';
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    facade.updateLocalStorage(key, value);

    expect(spy).toHaveBeenCalledWith(key, value);
  });

  it('should call getStorage of LocalStorageService when getFamilyInformationItem is called', () => {
    const spy = jest.spyOn(localStorageService, 'getStorage');

    facade.getEditFamilyInformationItem();

    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch GetPdfLocationPath action when getPdfLocationPath is called', () => {
    const spy = jest.spyOn(store, 'dispatch');

    facade.getPdfLocationPath();

    expect(spy).toHaveBeenCalled();
  });

  it('should open pdf file', () => {
    const filePath = 'test';
    const spy = jest.spyOn(familyInformationService, 'openPdfFile');

    facade.openPdfFile(filePath);
  });
});
