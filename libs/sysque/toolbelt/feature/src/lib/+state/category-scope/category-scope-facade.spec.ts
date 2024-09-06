/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BehaviorSubject, Observable } from 'rxjs';
import { CategoryScopeFacade } from './category-scope-facade';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import { MenuItemProperties } from '../../models/menu-item-properties';
import { GlobalConstants } from '../../constants/global-constants';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { AddFamilyInformationTypeDialog } from '../../models/family-information-model';
import { DockableDrawingObject } from '../../models/dockable-drawing-object';
import { AddFittingsReceiveController } from '../../receive-controllers/add-fittings-receive-controller';
import { IFamilyInformationItem } from '../../components/add-family-information/add-family-information-types';
import { SysQueStateService } from '../../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';

describe('CategoryScopeFacade', () => {
  let facade: CategoryScopeFacade;
  let receiveMessageHandlerMock: any;
  let localStorageServiceMock: any;
  let backendServiceMock: any;
  let storeMock: any;  
  let electricalServiceState = <SysQueStateService>(<unknown>{
    getElectricalState : jest.fn(),
    getManageSrcState : jest.fn(),
    setManageSrcState : jest.fn(),
    setManageDestState : jest.fn(),
    setElectricalState : jest.fn(),
    getManageDestState : jest.fn(),
  });

  const fittingList: Item = {
    name: 'test',
    itemType: 'type',
    descriptionInstance: '',
    descriptionType: '',
    id: '',
    isDefault: false,
    defaultFor: '',
    displayPosition: '',
    position: '',
    image: '',
    isDisabled: false,
    tooltipItems: [],
    specId: '',
    fittingType: '',
    connectors: '',
    shape: '',
    lengthTooltip: '',
    manufacturer: '',
    sizeRange: '',
    serviceType: '',
    serviceTypeColor: '',
    bendRadius: '',
    leadLength: '',
    angle: '',
    category: '',
    unit: '',
    spacing: '',
    distFromFittings: '',
    distFromCoupling: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorHangerRodLength: '',
    errorHangerColor: '',
    rodDiameter: '',
    noOverride: false,
    isEditViewSettings: false,
    isHanger: '',
    isSysQueConnectOn: false,
    offsetType: '',
    bendType: '',
    imageDescriptionType: ImageDescriptionType.INN,
    itemPath: '',
    centerRadius: '',
    height: '',
  };
  const dockedState: SysqueElectricalState = {
    fittingList: [fittingList],
    systemList: [],
    categoryList: [],
    selectedCategory: '',
    selectedSystem: '',
    checkBoxConfigs: [],
    isHangerNeeded: false,
    isCableTrayClearanceNeeded: false,
    showCategoryList: false,
    showAddFittingBtn: false,
    isCableTrayClearance: false,
    onlyFittingProcess: false,
    processingEnabled: undefined,
    showNonStandard: undefined,
    cableTrayNumberText: [],
    projectName: '',
    projectAndPanelName: [],
    wirefillSpec: '',
  };

  beforeEach(() => {
    receiveMessageHandlerMock = {
      registerController: jest.fn(),
    };
    localStorageServiceMock = {
      localStorageUpdate$: new BehaviorSubject<string>('test'),
      getLocalStorageUpdateForCopiedItems: jest.fn(),
      updateLocalStorage: jest.fn(),
      getStorage: jest.fn(),
      updateStorage: jest.fn(),
      updateDispatchLocalStorage: jest.fn(),
    };
    backendServiceMock = {
      downloadFitting: jest.fn(),
      setRemoveDefaultFitting: jest.fn(),
      enableDisableFitting: jest.fn(),
      deleteItem: jest.fn(),
      messageHandler: {
        sendRequestAsync: jest.fn(),
      },
    };

    storeMock = {
      dispatch: jest.fn(),
    };
    facade = new CategoryScopeFacade(
      receiveMessageHandlerMock,
      localStorageServiceMock,
      backendServiceMock,
      storeMock,
      electricalServiceState,
    );
  });

  it('should return the localStorageUpdate$ BehaviorSubject', () => {
    const result = facade.getLocalStorageUpdate();
    expect(result).toBe(localStorageServiceMock.localStorageUpdate$);
  });

  it('should register AddFittingsReceiveController when windowKey is adf or src', () => {
    facade.windowKey.next('adf');
    facade.registerControllers();
    expect(receiveMessageHandlerMock.registerController).toHaveBeenCalledWith(
      new AddFittingsReceiveController(localStorageServiceMock, electricalServiceState)
    );

    receiveMessageHandlerMock.registerController.mockClear();

    facade.windowKey.next('src');
    facade.registerControllers();
    expect(receiveMessageHandlerMock.registerController).toHaveBeenCalledWith(
      new AddFittingsReceiveController(localStorageServiceMock, electricalServiceState)
    );
  });

  it('should update the menu items', () => {
    const firstCategory = 'Conduit';
    const item: Item = {
      descriptionInstance: 'Allied EG Galv Steel EMT Electrical Metallic Tubing PExPE',
      descriptionType: '',
      id: '2474706480158611',
      isDefault: false,
      displayPosition: '1',
      image: 'image',
      fittingType: 'FieldFabConduit',
      isEditViewSettings: false,
      isDisabled: false,
      isSysQueConnectOn: false,
      itemType: 'ElectricalTypeItems',
      name: 'Allied EG Galv Steel EMT Electrical Metallic Tubing PExPE',
      shape: 'FieldFabConduit',
      tooltipItems: [],
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: ''
    };
    const result = facade.menuItemsUpdate(item, 'Conduit', 'Dockable', firstCategory);
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Duplicate' }),
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Download Latest Fitting' }),
      ])
    );
  });

  it('should add "Copy", "Edit" and "Download Latest Fitting" to menu items', () => {
    const defaultCategory = 'Conduit';
    const firstCategory = 'Conduit';
    const item: Item = {
      itemType: 'ElectricalTypeItems',
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: '123',
      shape: 'Conduit',
      descriptionInstance: '',
      descriptionType: '',
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: ''
    };
    const result = facade.menuItemsUpdate(item, defaultCategory, 'Dockable', firstCategory);

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Download Latest Fitting' }),
      ])
    );
  });

  it('should add "Copy", "Take Off", "Take Off-Cut In" to menu items', () => {
    const defaultCategory = 'Conduit';
    const firstCategory = 'Conduit';
    const item: Item = {
      itemType: 'AddDefaultItem',
      isSysQueConnectOn: false,
      shape: 'Conduit',
      isHanger: '',
      offsetType: 'Test Offset Type',
      fittingType: 'MultiPort',
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isEditViewSettings: false,
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: ''
    };
    const result = facade.menuItemsUpdate(item, defaultCategory, 'Dockable', firstCategory);

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Take Off' }),
        expect.objectContaining({ text: 'Take Off-Cut In' }),
      ])
    );
  });

  it('should add "Edit", "Delete", "Set as default", "Disable" to menu items for other shape', () => {
    const defaultCategory = 'Conduit';
    const firstCategory = 'Conduit';
    const item: Item = {
      itemType: 'AddDefaultItem',
      isSysQueConnectOn: false,
      shape: 'Conduit',
      isDisabled: false,
      isEditViewSettings: false,
      fittingType: 'MultiPort',
      bendType: '',
      isDefault: false,
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      displayPosition: '',
      image: 'image',
      tooltipItems: [],
      name: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: ''
    };
    const result = facade.menuItemsUpdate(item, defaultCategory, 'Dockable', firstCategory);

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Set as default' }),
        expect.objectContaining({ text: 'Disable' }),
      ])
    );
  });

  it('should update the menu items with "Copy"', () => {
    const firstCategory = 'Conduit';
    const item: Item = {
      descriptionInstance: 'Allied EG Galv Steel EMT Electrical Metallic Tubing PExPE',
      descriptionType: '',
      id: '2474706480158611',
      isDefault: false,
      displayPosition: '1',
      image: '',
      fittingType: 'FieldFabConduit',
      isEditViewSettings: false,
      isDisabled: false,
      isSysQueConnectOn: false,
      itemType: 'ElectricalTypeItems',
      name: 'Allied EG Galv Steel EMT Electrical Metallic Tubing PExPE',
      shape: 'FieldFabConduit',
      tooltipItems: [],
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: ''
    };
    const result = facade.menuItemsUpdate(item, 'Conduit', 'Dockable', firstCategory);
    expect(result).toEqual(expect.arrayContaining([expect.objectContaining({ text: 'Copy' })]));
  });

  it('should call backendService.downloadFitting with the correct item when downloadFitting is called', () => {
    const itemId: string = '';

    facade.downloadFitting(itemId);

    expect(backendServiceMock.downloadFitting).toHaveBeenCalledWith(itemId);
  });

  it('should get tooltip item info', () => {
    const item: Item = {
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      displayPosition: 'Position',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: 'Fitting type',
      connectors: 'Connectors',
      shape: 'Shape',
      lengthTooltip: 'Length',
      manufacturer: 'Manufacturer',
      sizeRange: 'Size range',
      serviceType: 'Service type',
      serviceTypeColor: 'Service color',
      bendRadius: 'Bend radius',
      leadLength: 'Lead length',
      angle: 'Angle',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: ''
    };

    const result: TooltipItem[] = facade.getTooltipItemInfo(item, 'Conduit');

    expect(result.length).toBeGreaterThan(0);
  });

  it('should call backendService.setRemoveDefaultFitting when setRemoveDefaultFitting is called', () => {
    const menuItemProperties: MenuItemProperties = {
      systemName: 'system',
      categoryName: 'category',
      itemName: 'item',
    };
    const isDefault: boolean = true;

    facade.setRemoveDefaultFitting(menuItemProperties, isDefault);

    expect(backendServiceMock.setRemoveDefaultFitting).toHaveBeenCalled();
  });

  it('should call backendService.deleteItem when deleteFitting is called', () => {
    const menuItemProperties: MenuItemProperties = {
      systemName: 'system',
      categoryName: 'category',
      itemName: 'item',
    };

    facade.deleteItem(menuItemProperties);

    expect(backendServiceMock.deleteItem).toHaveBeenCalled();
  });

  it('should send request in backend service when getFittings is called', (done) => {
    const result: Item = {
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      defaultFor: '',
      displayPosition: '',
      position: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      specId: '',
      name: '',
      fittingType: '',
      connectors: '',
      shape: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offsetType: '',
      bendType: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: ''
    };
    const mockResult: Item[] = [result];
    const systemName: string = 'system';
    const categoryName: string = 'category';
    const spy = jest.spyOn(backendServiceMock.messageHandler, 'sendRequestAsync').mockResolvedValue(mockResult);
  
    facade
      .getFittings(systemName, categoryName)
      .then((result) => {
        expect(spy).toHaveBeenCalledWith(GlobalConstants.GetFittingsBySystemNameAndCategory, [
          systemName,
          categoryName
        ]);
        expect(result).toEqual(mockResult);
        done();
      })
      .catch(done);
  });

  it('should send request in backend service when sendDrawingOptions is called', () => {
    const drawingObject: DockableDrawingObject = {
      systemSelected: 'test1',
      categorySelected: 'test2',
      itemName: 'item',
    };

    const spy = jest.spyOn(backendServiceMock.messageHandler, 'sendRequestAsync');

    facade.sendDrawingOptions(GlobalConstants.DrawingCommand, drawingObject);

    expect(spy).toHaveBeenCalledWith(GlobalConstants.DrawingCommand, [drawingObject]);
  });

  it('should trigger localStorageUpdate$ with MANAGE_MODE_DESTINATION_SYSTEM_STATE', () => {
      
    const spy = jest.spyOn(electricalServiceState, 'setManageSrcState');

    facade.getLocalStorageUpdateForManageDest(dockedState);
    
    expect(spy).toHaveBeenCalledWith(dockedState);
  });

  it('should call backendService.setRemoveDefaultFitting when setRemoveDefaultFitting is called', () => {
    const menuItemProperties: MenuItemProperties = {
      systemName: 'system',
      categoryName: 'category',
      itemName: 'item',
    };

    facade.enableDisableFitting(menuItemProperties);

    expect(backendServiceMock.enableDisableFitting).toHaveBeenCalled();
  });

  it('should call updateStorage method of localStorageService with the provided key and value', () => {
    // Arrange
    const key = 'testKey';
    const value = 'testValue';
    const updateStorageSpy = jest.spyOn(localStorageServiceMock, 'updateDispatchLocalStorage');

    // Act
    facade.updateLocalStorage(key, value);

    // Assert
    expect(updateStorageSpy).toHaveBeenCalledWith(key, value);
  });

  it('should create add family information based on item type', () => {
    // Arrange
    const sysquePopupConfig = {
      width: 1080,
      height: 915,
    };
    jest.spyOn(storeMock, 'dispatch');
    const sendPopupRoutingActionSpy = jest.fn().mockReturnValue({
      route: GlobalConstants.CABLE_TRAY_FAMILY_INFORMATION_DIALOG,
      width: sysquePopupConfig.width,
      height: sysquePopupConfig.height,
    });
    jest.spyOn(storeMock, 'dispatch').mockImplementation(sendPopupRoutingActionSpy);

    // Act
    facade.createAddFamilyInformationBasedOnItemType(AddFamilyInformationTypeDialog.CableTrayDialog);

    // Assert
    expect(storeMock.dispatch).toHaveBeenCalledTimes(1);
  });

  it('should create add family information based on item type', () => {
    // Arrange
    const sysquePopupConfig = {
      width: 1080,
      height: 915,
    };
    jest.spyOn(storeMock, 'dispatch');
    const sendPopupRoutingActionSpy = jest.fn().mockReturnValue({
      route: GlobalConstants.CONDUIT_FAMILY_INFORMATION_DIALOG,
      width: sysquePopupConfig.width,
      height: sysquePopupConfig.height,
    });
    jest.spyOn(storeMock, 'dispatch').mockImplementation(sendPopupRoutingActionSpy);

    // Act
    facade.createAddFamilyInformationBasedOnItemType(AddFamilyInformationTypeDialog.ConduitDialog);

    // Assert
    expect(storeMock.dispatch).toHaveBeenCalledTimes(1);
  });

  it('should create add family information based on item type', () => {
    // Arrange
    const sysquePopupConfig = {
      width: 1080,
      height: 915,
    };
    jest.spyOn(storeMock, 'dispatch');
    const sendPopupRoutingActionSpy = jest.fn().mockReturnValue({
      route: GlobalConstants.JUNCTION_BOX_FAMILY_INFORMATION_DIALOG,
      width: sysquePopupConfig.width,
      height: sysquePopupConfig.height,
    });
    jest.spyOn(storeMock, 'dispatch').mockImplementation(sendPopupRoutingActionSpy);

    // Act
    facade.createAddFamilyInformationBasedOnItemType(AddFamilyInformationTypeDialog.JunctionBoxFamilyInformationDialog);

    // Assert
    expect(storeMock.dispatch).toHaveBeenCalledTimes(1);
  });

  it('should create add family information based on item type', () => {
    // Arrange
    const sysquePopupConfig = {
      width: 1080,
      height: 915,
    };
    jest.spyOn(storeMock, 'dispatch');
    const sendPopupRoutingActionSpy = jest.fn().mockReturnValue({
      route: GlobalConstants.FIELD_FAB_FAMILY_INFORMATION_DIALOG,
      width: sysquePopupConfig.width,
      height: sysquePopupConfig.height,
    });
    jest.spyOn(storeMock, 'dispatch').mockImplementation(sendPopupRoutingActionSpy);

    // Act
    facade.createAddFamilyInformationBasedOnItemType(AddFamilyInformationTypeDialog.FieldFabDialog);

    // Assert
    expect(storeMock.dispatch).toHaveBeenCalledTimes(1);
  });

  it('should create add family information based on item type', () => {
    // Arrange
    const sysquePopupConfig = {
      width: 1080,
      height: 915,
    };
    jest.spyOn(storeMock, 'dispatch');
    const sendPopupRoutingActionSpy = jest.fn().mockReturnValue({
      route: GlobalConstants.HAND_AND_MACHINE_BEND_FAMILY_INFORMATION_DIALOG,
      width: sysquePopupConfig.width,
      height: sysquePopupConfig.height,
    });
    jest.spyOn(storeMock, 'dispatch').mockImplementation(sendPopupRoutingActionSpy);

    // Act
    facade.createAddFamilyInformationBasedOnItemType(AddFamilyInformationTypeDialog.HandAndMachineBendFamilyInformationDialog);

    // Assert
    expect(storeMock.dispatch).toHaveBeenCalledTimes(1);
  });

  it('should create add family information based on item type', () => {
    // Arrange
    const sysquePopupConfig = {
      width: 1280,
      height: 765,
    };
    jest.spyOn(storeMock, 'dispatch');
    const sendPopupRoutingActionSpy = jest.fn().mockReturnValue({
      route: GlobalConstants.KICK_HAND_AND_MACHINE_BEND_FAMILY_INFORMATION_DIALOG,
      width: sysquePopupConfig.width,
      height: sysquePopupConfig.height,
    });
    jest.spyOn(storeMock, 'dispatch').mockImplementation(sendPopupRoutingActionSpy);

    // Act
    facade.createAddFamilyInformationBasedOnItemType(AddFamilyInformationTypeDialog.KickHandAndMachineBendFamilyInformationDialog);

    // Assert
    expect(storeMock.dispatch).toHaveBeenCalledTimes(1);
  });

  
  it('should create add family information based on item type', () => {
    // Arrange
    const sysquePopupConfig = {
      width: 1280,
      height: 765,
    };
    jest.spyOn(storeMock, 'dispatch');
    const sendPopupRoutingActionSpy = jest.fn().mockReturnValue({
      route: GlobalConstants.USER_CUSTOM_CONTENT_FAMILY_INFORMATION_DIALOG,
      width: sysquePopupConfig.width,
      height: sysquePopupConfig.height,
    });
    jest.spyOn(storeMock, 'dispatch').mockImplementation(sendPopupRoutingActionSpy);

    // Act
    facade.createAddFamilyInformationBasedOnItemType(AddFamilyInformationTypeDialog.UserCustomContentDialog);

    // Assert
    expect(storeMock.dispatch).toHaveBeenCalledTimes(1);
  });

  it('should create add family information based on item type', () => {
    // Arrange
    const sysquePopupConfig = {
      width: 1280,
      height: 765,
    };
    jest.spyOn(storeMock, 'dispatch');
    const sendPopupRoutingActionSpy = jest.fn().mockReturnValue({
      route: GlobalConstants.KICK_HAND_AND_MACHINE_BEND_FAMILY_INFORMATION_DIALOG,
      width: sysquePopupConfig.width,
      height: sysquePopupConfig.height,
    });
    jest.spyOn(storeMock, 'dispatch').mockImplementation(sendPopupRoutingActionSpy);

    // Act
    facade.createAddFamilyInformationBasedOnItemType(AddFamilyInformationTypeDialog.KickHandAndMachineBendFamilyInformationDialog);

    // Assert
    expect(storeMock.dispatch).toHaveBeenCalledTimes(1);
  });

  it('should create add family information based on item type', () => {
    // Arrange
    const sysquePopupConfig = {
      width: 1280,
      height: 765,
    };
    jest.spyOn(storeMock, 'dispatch');
    const sendPopupRoutingActionSpy = jest.fn().mockReturnValue({
      route: GlobalConstants.HANGER_SPECIFICATION_FAMILY_INFORMATION_DIALOG,
      width: sysquePopupConfig.width,
      height: sysquePopupConfig.height,
    });
    jest.spyOn(storeMock, 'dispatch').mockImplementation(sendPopupRoutingActionSpy);

    // Act
    facade.createAddFamilyInformationBasedOnItemType(AddFamilyInformationTypeDialog.HangerSpecificationDialog);

    // Assert
    expect(storeMock.dispatch).toHaveBeenCalledTimes(1);
  });

  it('getAddFamilyInformationDialogType', () => {
    // Arrange
    const item: IFamilyInformationItem = {
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      defaultFor: '',
      displayPosition: '',
      position: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      specId: '',
      name: '',
      fittingType: '',
      connectors: '',
      shape: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offsetType: '',
      bendType: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: '',
      isFromEdit: false,
      isFromDuplicate: false,
      systemName: '',
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      lineWeight: '',
      linePattern: '',
      length: '',
      serviceTypes: [],
      supportDiscipline: '',
      parameters: undefined,
      pushParameters: '',
      material: '',
      csvName: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      isEquipment: false,
      jBoxType: '',
      pdfLocation: '',
      isUpgradeFieldFabBend: '',
      takeUp: '',
      extraField: '',
      familyCategoryName: '',
      leadOutLength: '',
      guid: '',
      model: '',
      nominalSize: '',
      userCustomFamilyID: ''
    };

    jest.spyOn(storeMock, 'dispatch');
    jest.spyOn(localStorageServiceMock, 'getStorage').mockReturnValue('selectedSystem');

    // Act
    facade.getAddFamilyInformationDialogType(item);

    // Assert
    expect(storeMock.dispatch).toHaveBeenCalledTimes(1);
  });
  it('should return the value of isSysqueConnectOn from localStorage', () => {
    const isSysqueConnectOn = true;
    jest.spyOn(localStorageServiceMock, 'getStorage').mockReturnValue(isSysqueConnectOn);
  
    const result = facade.getSysqueConnectState();
  
    expect(localStorageServiceMock.getStorage).toHaveBeenCalledWith(GlobalConstants.IS_SYSQUE_CONNECT_ON);
    expect(result).toBe(isSysqueConnectOn);
  });
  
  it('should return the value from local storage for the given key', () => {
    const key = 'testKey';
    const value = 'testValue';
    jest.spyOn(localStorageServiceMock, 'getStorage').mockReturnValue(value);
  
    const result = facade.getLocalStorage(key);
  
    expect(localStorageServiceMock.getStorage).toHaveBeenCalledWith(key);
    expect(result).toBe(value);
  });
  
  it('should return the system state from local storage', () => {
    const systemState = { selectedSystem: 'System1', selectedCategory: 'Category1' };
    jest.spyOn(localStorageServiceMock, 'getStorage').mockReturnValue(systemState);
  
    const result = facade.getSystemState();
  
    expect(result).toEqual(systemState);
    expect(localStorageServiceMock.getStorage).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
  });

  it('should update the fitting list for copy state', () => {
    // Arrange
    const currentManageDestSubject = {
      selectedSystem: 'system',
      fittingList: [
        { isCopyState: true },
        { isCopyState: false },
        { isCopyState: true },
      ],
    };
    const state = {
      selectedSystem: 'system',
      fittingList: [
        { isCopyState: false },
        { isCopyState: true },
        { isCopyState: false },
      ],
    };
    const expectedState = {
      selectedSystem: 'system',
      fittingList: [
        { isCopyState: false },
        { isCopyState: false },
        { isCopyState: false },
      ],
    };
    jest.spyOn(localStorageServiceMock, 'getStorage').mockReturnValue(dockedState);
    jest.spyOn(electricalServiceState, 'setManageDestState');
    
    // Act
    facade.updateManageDestForCopyFittingList(dockedState);
  
    // Assert
    expect(electricalServiceState.setManageDestState).toHaveBeenCalledWith(dockedState);
  });
  
  
  it('should return the manage source state', () => {
  
    jest.spyOn(electricalServiceState, 'getManageSrcState').mockReturnValue(dockedState);
  
    const result = facade.getSrcState();
  
    expect(result).toEqual(dockedState);
  });
  
    it('should set the src state in the sysqueStateService', () => {
          
      // Act
      facade.setSrcState(dockedState);
  
      // Assert
      expect(electricalServiceState.setManageSrcState).toHaveBeenCalledWith(dockedState);
    });

  
  it('should return the docked state from the sysqueStateService if it exists', () => {
    
    jest.spyOn(electricalServiceState, 'getElectricalState').mockReturnValue(dockedState);
    jest.spyOn(localStorageServiceMock, 'getStorage').mockReturnValue(dockedState);
  
    const result = facade.getDockedState(false);
  
    expect(result).toEqual(dockedState);
  });
});
