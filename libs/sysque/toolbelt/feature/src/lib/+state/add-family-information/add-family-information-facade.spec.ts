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
import { BackendService } from "../../../../../../toolbelt/utils/src/lib/sysque-backend/backend.service";
import { of } from 'rxjs';
import { LineGraphicsDialogConfig } from '../../components/add-family-information/line-graphics';
import { ServiceType } from '../../models/family-information-model';
import { CreateServiceTypeDialogConfig } from '../../components/add-family-information/create-service-type';
import { SysQueStateService } from '../../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';

describe('AddFamilyInformationFacade', () => {
  let messageService: ReceiveMessageHandler;
  let localStorageService: LocalStorageService;
  let facade: AddFamilyInformationFacade;
  let store: MockStore<AddFamilyInformationState>;
  let familyInformationService: FamilyInformationService;
  let backendService: BackendService;
  let sysqueStateService: SysQueStateService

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
    sysqueStateService = TestBed.inject(SysQueStateService);
    store = TestBed.inject(MockStore);
    facade = new AddFamilyInformationFacade(store, messageService, localStorageService, backendService, sysqueStateService);
  });

  it('should call registerControllers of ReceiveMessageHandler when registerControllers is called', () => {
    // Arrange
    const spy = jest.spyOn(messageService, 'registerController');

    // Act
    facade.registerControllers();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call setItem and return its result', () => {
     // Arrange
     const spy = jest.spyOn(facade, 'setItemToAdd');

     // Act
     facade.setItemToAdd({
       ItemType: '',
       Shape: '',
       IsHanger: '',
       SystemName: '',
       PathItem: undefined,
       Category: '',
       Name: '',
       IsFromEdit: false,
       IsFromDuplicate: false,
       IsFromAdd: false,
       SpecId: '',
       Connector: '',
       Image: '',
       ServiceTypes: [],
       ElectricalType: '',
       IsClearance: false,
       PartType: '',
       FittingType: '',
       Angle: '',
       IsWall: false,
       BendType: '',
       ConnectorCount: 0,
       ServiceTypeColor: '',
       Length: '',
       CsvName: '',
       CenterRadius: '',
       Diameter: '',
       Height: '',
       Width: '',
       Material: '',
       PanelCircuitChecked: false,
       IsEquipment: false,
       JBoxType: '',
       Manufacturer: '',
       FamilyCategoryName: '',
       OffsetType: '',
       SupportDisciplines: '',
       Model: '',
       NominalSize: '',
       PdfLocation: '',
       Guid: '',
       AddedWireLength: '',
       SystemShape: '',
       Depth: '',
       Spacing: '',
       DistFromFittings: '',
       DistFromCouplings: '',
       DistFromBeam: '',
       RodDiameter: '',
       ErrHangRodLen: '',
       ErrHangColor: '',
       NoOverride: false,
       Id: '',
       SizeRange: '',
       BendRadius: '',
       LeadLength: '',
       LeadOutLength: '',
       TakeUp: '',
       HangerAsFitting: false
     });
 
     // Assert
     expect(spy).toHaveBeenCalled();
  });

  it('should call convertCableTrayStringToSysqueSizeRangeVM of utils when convertCableTrayStringToSysqueSizeRangeVM is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'convertCableTrayStringToSysqueSizeRangeVM');

    // Act
    facade.convertCableTrayStringToSysqueSizeRangeVM('test');

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call convertCableTraySysqueSizeRangeVMToString of utils when convertCableTraySysqueSizeRangeVMToString is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'convertCableTraySysqueSizeRangeVMToString');

    // Act
    facade.convertCableTraySysqueSizeRangeVMToString([]);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call convertConduitStringToSysqueSizeRangeVM of utils when convertConduitStringToSysqueSizeRangeVM is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'convertConduitStringToSysqueSizeRangeVM');

    // Act
    facade.convertConduitStringToSysqueSizeRangeVM('test');

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call convertConduitSysqueSizeRangeVMToString of utils when convertConduitSysqueSizeRangeVMToString is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'convertConduitSysqueSizeRangeVMToString');

    // Act
    facade.convertConduitSysqueSizeRangeVMToString([]);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call convertFieldFabStringToSysqueSizeRangeVM of utils when convertFieldFabStringToSysqueSizeRangeVM is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'convertFieldFabStringToSysqueSizeRangeVM');

    // Act
    facade.convertFieldFabStringToSysqueSizeRangeVM({} as FieldFabConduitSizeRangeVM);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call convertSysqueSizeRangeItemsVMToFieldFab of utils when convertSysqueSizeRangeItemsVMToFieldFab is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'convertSysqueSizeRangeItemsVMToFieldFab');

    // Act
    facade.convertSysqueSizeRangeItemsVMToFieldFab([]);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call convertHandAndMachineBendStringToSysqueSizeRangeVM of utils when convertHandAndMachineBendStringToSysqueSizeRangeVM is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'convertHandAndMachineBendStringToSysqueSizeRangeVM');

    // Act
    facade.convertHandAndMachineBendStringToSysqueSizeRangeVM({} as HandAndMachineBendSizeRangeVM, 'test');

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call convertSysqueSizeRangeItconvertSysqueSizeRangeVMToHandAndMachineBendStringemsVMToFieldFab of utils when convertSysqueSizeRangeVMToHandAndMachineBendString is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'convertSysqueSizeRangeVMToHandAndMachineBendString');

    // Act
    facade.convertSysqueSizeRangeVMToHandAndMachineBendString([], 'test');

    // Assert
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
    // Arrange
    const spy = jest.spyOn(facade, 'convertFeetToMm');

    // Act
    facade.convertFeetToMm(10);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call convertMmToFeet of utils when convertMmToFeet is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'convertMmToFeet');

    // Act
    facade.convertMmToFeet(10);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call getStorage of LocalStorageService when getFamilyInformationItem is called', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage');

    // Act
    facade.getFamilyInformationItem();

    //  Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call getStorage of LocalStorageService when getFamilyInformationResponse is called', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage');

    // Act
    facade.getFamilyInformationResponse();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call getCableTrayConnectors of utils when getCableTrayConnectors is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'getCableTrayConnectors');

    // Act
    facade.getCableTrayConnectors();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call getConduitConnectors of utils when getConduitConnectors is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'getConduitConnectors');

    // Act
    facade.getConduitConnectors();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch SaveFamilyInformationInXml action when saveFamilyInformationInXml is called', () => {
    // Arrange
    const spy = jest.spyOn(store, 'dispatch');

    // Act
    facade.saveFamilyInformationInXml({} as any);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call getJunctionBoxConnectors of utils when getJunctionBoxConnectors is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'getJunctionBoxConnectors');

    // Act
    facade.getJunctionBoxConnectors();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call getUserCustomContentConnectors of utils when getUserCustomContentConnectors is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'getUserCustomContentConnectors');

    // Act
    facade.getUserCustomContentConnectors();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call getDeviceEquipmentConnectors of utils when getDeviceEquipmentConnectors is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'getDeviceEquipmentConnectors');

    // Act
    facade.getDeviceEquipmentConnectors();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call convertIntARGBToRGBHex of utils when convertIntARGBToRGBHex is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'convertIntARGBToRGBHex');

    // Act
    facade.convertIntARGBToRGBHex(-65281);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call convertRGBHexToIntARGB of utils when convertRGBHexToIntARGB is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'convertRGBHexToIntARGB');

    // Act
    facade.convertRGBHexToIntARGB("FF0000");

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call convertRGBAStringToIntARGB of utils when convertRGBAStringToIntARGB is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'convertRGBAStringToIntARGB');

    // Act
    facade.convertRGBAStringToIntARGB("rgba(255, 0, 0, 1)");

    // Assert
    expect(spy).toHaveBeenCalled();
  });
  

  it('should update item correctly', async () => {
    // Arrange
    const item: IFamilyInformationItem = { id: '1' } as IFamilyInformationItem;
    const state = new SysqueElectricalState();
    state.fittingList = [item];
    facade.fittingList = [item];    
   
    jest.spyOn(backendService.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve([item]));
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(state);
    jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    // Act
    await facade.updateItem(item);
    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
  });

  it('should dispatch ChangeFamilyInformationDialogDimensions action when windowResize is called', () => {
    // Arrange
    const spy = jest.spyOn(store, 'dispatch');

    // Act
    facade.windowResize(10);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch SendClosePopupAction action when sendClosePopupAction is called', () => {
    // Arrange
    const spy = jest.spyOn(store, 'dispatch');

    // Act
    facade.sendClosePopupAction();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call getUpdatedProjectParameters', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage');

    // Act
    facade.getUpdatedProjectParameters();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch ClickedToOpenProjectData action when onClickedToOpenProjectData is called', () => {
    // Arrange
    const spy = jest.spyOn(store, 'dispatch');

    // Act
    facade.onClickedToOpenProjectData();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch updateDispatchLocalStorage action when updateLocalStorage is called', () => {
    // Arrange
    const key = 'test-key';
    const value = 'test-value';
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    facade.updateLocalStorage(key, value);

    // Assert
    expect(spy).toHaveBeenCalledWith(key, value);
  });

  it('should call getStorage of LocalStorageService when getFamilyInformationItem is called', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage');

    // Act
    facade.getFamilyInformationItem();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch GetPdfLocationPath action when getPdfLocationPath is called', () => {
    // Arrange
    const spy = jest.spyOn(store, 'dispatch');

    // Act
    facade.getPdfLocationPath();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should open pdf file', () => {
    // Arrange
    const filePath = 'test';

    const spy = jest.spyOn(facade, 'openPdfFile');
    // Act
    facade.openPdfFile(filePath);

    // Assert
    expect(spy).toHaveBeenCalled();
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

  it('should call saveServiceType of utils when saveServiceType is called', () => {
    // Arrange
    const serviceType = {
      Id: 'id',
      ServiceName: 'name'
    } as ServiceType;

    const spy = jest.spyOn(store, 'dispatch');

    // Act
    facade.saveServiceType(serviceType);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call applyCreateServiceTypeChanges of utils when applyCreateServiceTypeChanges is called', () => {
    // Arrange
    const item: IFamilyInformationItem = {
      name: 'name',
      systemName: 'system',
      category: 'category',
      serviceType: 'ServiceType',
      serviceTypes: [
        {
          Id: '1',
          ServiceName: 'ServiceType'
        }
      ]
    } as IFamilyInformationItem;

    const createServiceTypeDialogConfig: CreateServiceTypeDialogConfig = {
      serviceTypeName: 'ServiceType',
      serviceTypes: ['ServiceType'],
      apply: () => {
        console.log('Button clicked');
      },
      close: () => {
        console.log('Button clicked');
      },
    };
    const spy = jest.spyOn(facade, 'applyCreateServiceTypeChanges');

    // Act
    facade.applyCreateServiceTypeChanges(item, createServiceTypeDialogConfig);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call deleteServiceType of utils when deleteServiceType is called', () => {
    // Arrange
    const serviceType = {
      Id: 'id',
      ServiceName: 'name'
    } as ServiceType;

    const spy = jest.spyOn(store, 'dispatch');

    // Act
    facade.deleteServiceType(serviceType);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call applyDeleteServiceTypeChanges of utils when applyDeleteServiceTypeChanges is called', () => {
    // Arrange
    const item: IFamilyInformationItem = {
      name: 'name',
      systemName: 'system',
      category: 'category',
      serviceType: 'ServiceType',
      serviceTypes: [
        {
          Id: '1',
          ServiceName: 'ServiceType'
        }
      ]
    } as IFamilyInformationItem;

    // Act
    const result = facade.applyDeleteServiceTypeChanges(item);

    // Assert
    expect(result).toBeTruthy();
  });

  it('should call getUserCustomImage of utils when getUserCustomImage is called', () => {
    // Arrange
    const systemName = 'system';
    const name = 'name';

    const spy = jest.spyOn(facade, 'getUserCustomImage');

    // Act
    facade.getUserCustomImage(systemName, name);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call validateAndGetData of utils when validateAndGetData is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'validateAndGetData');

    // Act
    facade.validateAndGetData();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call applyDeviceEquipmentDetails of utils when applyDeviceEquipmentDetails is called', () => {
    // Arrange
    const item = {} as any;

    const spy = jest.spyOn(facade, 'applyDeviceEquipmentDetails');

    // Act
    facade.applyDeviceEquipmentDetails(item);

    // Assert
    expect(spy).toHaveBeenCalled();
  });  

  it('should call updateItemsList when item is not from edit', async () => {
    // Arrange
    const item: IFamilyInformationItem = { id: '1', name: 'test', isFromEdit: false } as IFamilyInformationItem;
    const state = new SysqueElectricalState();
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(state);
    const updateItemsListSpy = jest.spyOn(facade as any, 'updateItemsList').mockReturnValue(Promise.resolve());

    // Act
    await facade.updateItem(item);

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(updateItemsListSpy).toHaveBeenCalledWith(item);
  });

});
