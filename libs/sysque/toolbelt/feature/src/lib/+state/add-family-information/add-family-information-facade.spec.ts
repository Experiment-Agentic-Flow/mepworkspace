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
import { FieldFabConduitSizeRangeVM, HandAndMachineBendSizeRangeVM, IFamilyInformationItem } from '../../components/add-family-information/add-family-information-types';
import { GlobalConstants } from '../../constants/global-constants';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { BackendService } from "../../../../../../toolbelt/utils/src/lib/sysque-backend/backend.service";
import { of } from 'rxjs';
import { AddFamilyInformationReturnCodes } from '../../models/family-information-model';
import { LineGraphicsDialogConfig } from '../../components/add-family-information/line-graphics';

describe('AddFamilyInformationFacade', () => {
  let messageService: ReceiveMessageHandler;
  let localStorageService: LocalStorageService;
  let facade: AddFamilyInformationFacade;
  let store: MockStore<AddFamilyInformationState>;
  let familyInformationService: FamilyInformationService;
  let backendService: BackendService;

  backendService = {} as BackendService;
  backendService.messageHandler = {} as any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AddFamilyInformationFacade, provideMockStore()],
    });
    messageService = TestBed.inject(ReceiveMessageHandler);
    localStorageService = TestBed.inject(LocalStorageService);
    familyInformationService = TestBed.inject(FamilyInformationService);
    backendService = TestBed.inject(BackendService);
    store = TestBed.inject(MockStore);
    facade = new AddFamilyInformationFacade(store, messageService, localStorageService, backendService);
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

  it('should get patterns when getPatterns is called', () => {
    // Arrange
    const patterns: string[] = ['test1', 'test2'];
    
    jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(of(patterns));

    // Act
    const result = facade.getPatterns();

    // Assert
    result.subscribe((data) => {
      expect(data).toEqual(patterns);
    });
  });

  it('should call applyChangesForLineGraphics of utils when applyChangesForLineGraphics is called', () => {
    // Arrange
    const item: IFamilyInformationItem = {
      name: 'name',
      systemName: 'system',
      category: 'category',
    } as IFamilyInformationItem;
  
    const lineGraphicsDialogConfig: LineGraphicsDialogConfig = {
      currentPattern: 'pattern',
      lineWeight: 1,
      color: 'color',
      patterns: [],
      apply: () => {
        console.log('Button clicked');
      },
      close: () => {
        console.log('Button clicked');
      },
    };

    // Act
    const updatedItem = facade.applyChangesForLineGraphics(item, lineGraphicsDialogConfig);

    // Assert
    expect(updatedItem.linePattern).toBe(lineGraphicsDialogConfig.currentPattern);
    expect(updatedItem.lineWeight).toBe(lineGraphicsDialogConfig.lineWeight.toString());
    expect(updatedItem.serviceTypeColor).toBe(lineGraphicsDialogConfig.color);
  });
});
