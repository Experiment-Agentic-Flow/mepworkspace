/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BehaviorSubject } from 'rxjs';
import { CategoryScopeFacade } from './category-scope-facade';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import { MenuItemProperties } from '../../models/menu-item-properties';
import { GlobalConstants } from '../../constants/global-constants';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { AddFamilyInformationTypeDialog, InputData } from '../../models/family-information-model';
import { DockableDrawingObject } from '../../models/dockable-drawing-object';
import { AddFittingsReceiveController } from '../../receive-controllers/add-fittings-receive-controller';
import { DockableReceiveController } from '../../receive-controllers/dockable-receive-controller';

describe('CategoryScopeFacade', () => {
  let facade: CategoryScopeFacade;
  let receiveMessageHandlerMock: any;
  let localStorageServiceMock: any;
  let backendServiceMock: any;
  let storeMock: any;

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
        sendRequest: jest.fn(),
      },
    };

    storeMock = {
      dispatch: jest.fn(),
    };
    facade = new CategoryScopeFacade(receiveMessageHandlerMock, localStorageServiceMock, backendServiceMock, storeMock);
  });

  it('should return the localStorageUpdate$ BehaviorSubject', () => {
    const result = facade.getLocalStorageUpdate();
    expect(result).toBe(localStorageServiceMock.localStorageUpdate$);
  });

  it('should return an array of copied items from local storage', () => {
    // Arrange
    const item1: Item = {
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
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offSetType: '',
      bendType: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: '',
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: '',
      lineWeight: '',
      linePattern: '',
      length: '',
      serviceTypes: [],
      supportDiscipline: '',
      parameters: undefined,
      pushParameters: '',
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    };
    const item2: Item = {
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
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offSetType: '',
      bendType: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: '',
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: '',
      lineWeight: '',
      linePattern: '',
      length: '',
      serviceTypes: [],
      supportDiscipline: '',
      parameters: undefined,
      pushParameters: '',
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    };
    const copiedItems = [{item1}, {item2}];
    jest.spyOn(localStorageServiceMock, 'getStorage').mockReturnValue(copiedItems);
 
    // Act
    const result = facade.getLocalStorageUpdateForCopiedItems();
 
    // Assert
    expect(result).toEqual(copiedItems);
    expect(localStorageServiceMock.getStorage).toHaveBeenCalledWith(GlobalConstants.CopiedItems);
  });

  it('should register AddFittingsReceiveController when windowKey is adf or src', () => {
    facade.windowKey.next('adf');
    facade.registerControllers();
    expect(receiveMessageHandlerMock.registerController).toHaveBeenCalledWith(new AddFittingsReceiveController(localStorageServiceMock));

    receiveMessageHandlerMock.registerController.mockClear();

    facade.windowKey.next('src');
    facade.registerControllers();
    expect(receiveMessageHandlerMock.registerController).toHaveBeenCalledWith(new AddFittingsReceiveController(localStorageServiceMock));
  });

  it('should register DockableReceiveController when windowKey is sp', () => {
    facade.windowKey.next('sp');
    facade.registerControllers();
    expect(receiveMessageHandlerMock.registerController).toHaveBeenCalledWith(new DockableReceiveController(localStorageServiceMock));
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
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offSetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: '',
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: '',
      lineWeight: '',
      linePattern: '',
      length: '',
      serviceTypes: [],
      supportDiscipline: '',
      parameters: undefined,
      pushParameters: '',
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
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
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offSetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: '',
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: '',
      lineWeight: '',
      linePattern: '',
      length: '',
      serviceTypes: [],
      supportDiscipline: '',
      parameters: undefined,
      pushParameters: '',
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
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
      offSetType: 'Test Offset Type',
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
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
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
      systemName: '',
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: '',
      lineWeight: '',
      linePattern: '',
      length: '',
      serviceTypes: [],
      supportDiscipline: '',
      parameters: undefined,
      pushParameters: '',
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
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
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offSetType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: '',
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: '',
      lineWeight: '',
      linePattern: '',
      length: '',
      serviceTypes: [],
      supportDiscipline: '',
      parameters: undefined,
      pushParameters: '',
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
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
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offSetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: '',
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: '',
      lineWeight: '',
      linePattern: '',
      length: '',
      serviceTypes: [],
      supportDiscipline: '',
      parameters: undefined,
      pushParameters: '',
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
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
      serviceColor: 'Service color',
      bendRadius: 'Bend radius',
      leadLength: 'Lead length',
      angle: 'Angle',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offSetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: '',
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: '',
      lineWeight: '',
      linePattern: '',
      length: '',
      serviceTypes: [],
      supportDiscipline: '',
      parameters: undefined,
      pushParameters: '',
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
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

  it('should send request in backend service when getFittings is called', () => {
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
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offSetType: '',
      bendType: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: '',
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: '',
      lineWeight: '',
      linePattern: '',
      length: '',
      serviceTypes: [],
      supportDiscipline: '',
      parameters: undefined,
      pushParameters: '',
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    };
    const mockResult: Item[] = [result];
    const systemName: string = 'system';
    const categoryName: string = 'category';
    const spy = jest.spyOn(backendServiceMock.messageHandler, 'sendRequest').mockReturnValue(mockResult);

    const expectedResult: Item[] = facade.getFittings(systemName, categoryName);

    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetFittingsBySystemNameAndCategory, [systemName, categoryName]);
    expect(expectedResult).toEqual(mockResult);
  });

  it('should send request in backend service when sendDrawingOptions is called', () => {
    const drawingObject: DockableDrawingObject = {
      systemSelected: 'test1',
      categorySelected: 'test2',
      itemName: 'item',
    };

    const spy = jest.spyOn(backendServiceMock.messageHandler, 'sendRequest');

    facade.sendDrawingOptions(GlobalConstants.DrawingCommand, drawingObject);

    expect(spy).toHaveBeenCalledWith(GlobalConstants.DrawingCommand, [drawingObject]);
  });

  it('should trigger localStorageUpdate$ with MANAGE_MODE_DESTINATION_SYSTEM_STATE', () => {
    jest.spyOn(localStorageServiceMock.localStorageUpdate$, 'next');

    facade.getLocalStorageUpdateForManageDest();

    expect(localStorageServiceMock.localStorageUpdate$.next).toHaveBeenCalledWith(
      GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE
    );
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

  it('getAddFamilyInformationDialogType', () => {
    // Arrange
    const item: Item = {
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
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offSetType: '',
      bendType: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: '',
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: '',
      lineWeight: '',
      linePattern: '',
      length: '',
      serviceTypes: [],
      supportDiscipline: '',
      parameters: undefined,
      pushParameters: '',
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    };
    const inputData = new InputData(item);
    jest.spyOn(storeMock, 'dispatch');
    jest.spyOn(localStorageServiceMock, 'getStorage').mockReturnValue('selectedSystem');

    // Act
    facade.getAddFamilyInformationDialogType(item);

    // Assert
    expect(storeMock.dispatch).toHaveBeenCalledTimes(1);
  });
});
