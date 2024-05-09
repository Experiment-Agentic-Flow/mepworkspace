/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoryScopeComponent } from './category-scope.component';
import { DevExtremeModule, DxContextMenuComponent, DxSelectBoxModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, QueryList } from '@angular/core';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { By } from '@angular/platform-browser';
import { CATEGORY_SCOPE_FACADE_TOKEN } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/category-scope-facade-interface';
import { BehaviorSubject, of } from 'rxjs';
import { FittingDefaultReturnCodes } from '../../models/fitting-default-return-codes';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { GlobalConstants } from '../../constants/global-constants';
import { FittingEnableDisableReturnCodes } from '../../models/fitting-enable-disable-return-codes';
import { DeleteItemReturnCodes } from '../../models/delete-item-return-codes';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { IImageLabel } from '../../models/image-label-interface';
import { DockableDrawingObject } from '../../models/dockable-drawing-object';

describe('CategoryScopeComponent', () => {
  let component: CategoryScopeComponent;
  let fixture: ComponentFixture<CategoryScopeComponent>;
  const mockCategoryScopeFacade = {
    registerControllers: jest.fn(),
    sendDrawingOptions: jest.fn(),
    tooltipMouseEnter: jest.fn(),
    getLocalStorageUpdate: jest.fn().mockReturnValue(new BehaviorSubject<string>('test')),
    updateMenuItems: jest.fn(),
    menuItemsUpdate: jest.fn().mockReturnValue([{ text: 'Copy' }, { text: 'Duplicate' }]),
    getFittings: jest.fn().mockReturnValue([]),
    downloadFitting: jest.fn(),
    setRemoveDefaultFitting: jest.fn().mockReturnValue(FittingDefaultReturnCodes.SetAsDefault),
    getTooltipItemInfo: jest.fn().mockReturnValue([]),
    getLocalStorageUpdateForManageDest: jest.fn(),
    enableDisableFitting: jest.fn().mockReturnValue(FittingEnableDisableReturnCodes.Enable),
    getLocalStorageUpdateForCopiedItems: jest.fn().mockReturnValue([]),
    updateLocalStorage: jest.fn().mockReturnValue([]),
    deleteItem: jest.fn().mockRejectedValue(DeleteItemReturnCodes.Success),
    getAddFamilyInformationDialogType: jest.fn().mockReturnValue(''),
    createAddFamilyInformationBasedOnItemType: jest.fn().mockReturnValue([]),
    getLocalStorage: jest.fn(),
    windowKey: {
      next: jest.fn()
    }
  };

  const fittingItem1: Item = {
    descriptionInstance: 'Test Description',
    descriptionType: 'Test Description',
    angle: '45',
    connectors: '2',
    displayPosition: 'Test Position',
    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',
    serviceColor: 'Test Service Color',
    shape: 'Test Shape',
    serviceType: 'Test Service Type',
    leadLength: '5',
    bendRadius: '2',
    id: '123',
    isDefault: false,
    image: '',
    isDisabled: false,
    tooltipItems: [],
    lengthTooltip: '10',
    name: 'Test Name',
    fittingType: 'Elbow',
    category: 'Test Category',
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
    tooltipVisible: true,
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
    pushParameters: "",
    csvName: '',
    centerRadius: '',
    height: '',
    material: '',
    panelCircuitChecked: false,
    totalBendRun: '',
    addedWireLength: '',
    IsEquipment: false
  };

  const fittingItem2: Item = {
    descriptionInstance: 'Test Description',
    descriptionType: 'Test Description',
    angle: '45',
    connectors: '2',
    displayPosition: 'Test Position',
    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',
    serviceColor: 'Test Service Color',
    shape: 'Test Shape',
    serviceType: 'Test Service Type',
    leadLength: '5',
    bendRadius: '2',
    id: '123',
    isDefault: false,
    image: '',
    isDisabled: false,
    tooltipItems: [],
    lengthTooltip: '10',
    name: 'Test Name',
    fittingType: 'Elbow',
    category: 'Test Category',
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
    tooltipVisible: false,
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
    pushParameters: "",
    csvName: '',
    centerRadius: '',
    height: '',
    material: '',
    panelCircuitChecked: false,
    totalBendRun: '',
    addedWireLength: '',
    IsEquipment: false
  };
  const item: Item = {
    displayPosition: 'testPosition',
    descriptionInstance: '',
    descriptionType: '',
    id: '',
    isDefault: false,
    defaultFor: '',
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
    pushParameters: "",
    csvName: '',
    centerRadius: '',
    height: '',
    material: '',
    panelCircuitChecked: false,
    totalBendRun: '',
    addedWireLength: '',
    IsEquipment: false
  };

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    clearTimeout(component.tooltipTimeout);
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CategoryScopeComponent],
      imports: [DxSelectBoxModule, DevExtremeModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [{ provide: CATEGORY_SCOPE_FACADE_TOKEN, useValue: mockCategoryScopeFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryScopeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set defaultCategory if categoryList$ is not null and contains items on ngOnInit', () => {
    const mockCategories: TabDescription[] = [
      { tabName: 'Category 1', tabType: 'test', isCustomContent: 'test' },
      { tabName: 'Category 2', tabType: 'test', isCustomContent: 'test' },
    ];

    component.categoryList$ = of(mockCategories);

    component.ngOnInit();

    expect(component.defaultCategory).toBe('Category 1');
  });

  it('should emit category changes', () => {
    const spy = jest.spyOn(component.categoryChanged, 'emit');

    const event = { value: 'test' };

    component.onCategoryChanged(event);

    expect(spy).toHaveBeenCalledWith(event);
  });

  it('should not send drawing options if key is not "sp"', () => {
    component.key = 'adf';
    const item: Item = {
      name: 'test', itemType: 'type',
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
      pushParameters: "",
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    }; 
    const spy = jest.spyOn(mockCategoryScopeFacade, 'sendDrawingOptions');

    component.onItemClick(item);

    expect(spy).not.toHaveBeenCalled();
  });

  it('should send drawing options if key is "sp"', () => {
    component.key = 'sp';
    const item: Item = {
      name: 'test', itemType: 'type',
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
      pushParameters: "",
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    }; 
    const dockedState = { selectedSystem: 'system', selectedCategory: 'category', onlyFittingProcess: false, isHangerNeeded: false }; // Update with your actual DockedState structure
    jest.spyOn(mockCategoryScopeFacade, 'getLocalStorage').mockReturnValue(dockedState);
    const spy = jest.spyOn(mockCategoryScopeFacade, 'sendDrawingOptions');

    component.onItemClick(item);

    const expectedDrawingObject: DockableDrawingObject = {
      systemSelected: dockedState.selectedSystem,
      categorySelected: dockedState.selectedCategory,
      itemName: item.name,
      itemType: item.itemType,
      isProcessOnlyFitting: dockedState.onlyFittingProcess,
      isSysQueConnectOn: false,
      isHangerNeeded: dockedState.isHangerNeeded,
    };
    expect(spy).toHaveBeenCalledWith(GlobalConstants.DrawingCommand, expectedDrawingObject);
  });

  it('should return correct label and hasDescription when imageDescriptionType is IFN', () => {
    const item: Item = {
      name: 'Test Item',
      imageDescriptionType: ImageDescriptionType.IFN,
      descriptionInstance: 'Test Description Instance',
      descriptionType: 'Test Description Type',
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
      pushParameters: "",
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    };
    const imageLabel: IImageLabel = { label: item.name, hasDescription: true };

    const result = component.getImageLabel(item);

    expect(result).toEqual(imageLabel);
  });

  it('should return correct label and hasDescription when imageDescriptionType is IDS', () => {
    const item: Item = {
      name: 'Test Item',
      imageDescriptionType: ImageDescriptionType.IDS,
      descriptionInstance: 'Test Description Instance',
      descriptionType: 'Test Description Type',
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
      pushParameters: "",
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    };
    const imageLabel: IImageLabel = { label: item.descriptionInstance, hasDescription: true };

    const result = component.getImageLabel(item);

    expect(result).toEqual(imageLabel);
  });

  it('should return correct label and hasDescription when imageDescriptionType is IDT', () => {
    const item: Item = {
      name: 'Test Item',
      imageDescriptionType: ImageDescriptionType.IDT,
      descriptionInstance: 'Test Description Instance',
      descriptionType: 'Test Description Type',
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
      pushParameters: "",
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    };
    const imageLabel: IImageLabel = { label: item.descriptionType, hasDescription: true };

    const result = component.getImageLabel(item);

    expect(result).toEqual(imageLabel);
  });

  it('should return empty label and hasDescription false when imageDescriptionType is INN', () => {
    const item: Item = {
      name: 'Test Item',
      imageDescriptionType: ImageDescriptionType.INN,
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
      pushParameters: "",
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    };
    const imageLabel: IImageLabel = { label: '', hasDescription: false };

    const result = component.getImageLabel(item);

    expect(result).toEqual(imageLabel);
  });

  it('should close all context menus on document click', () => {
    const contextMenu1 = { visible: true };
    const contextMenu2 = { visible: true };

    const contextMenus = new QueryList<DxContextMenuComponent>();
    contextMenus.reset([contextMenu1, contextMenu2] as DxContextMenuComponent[]);

    component.contextMenus = contextMenus;
    component.fittingsList = [fittingItem1];

    component.onDocumentClick(new MouseEvent('click'));

    expect(contextMenu1.visible).toBe(false);
    expect(contextMenu2.visible).toBe(false);
  });

  it('should close all context menus on document click', () => {
    const contextMenu1 = { visible: true };
    const contextMenu2 = { visible: true };

    const contextMenus = new QueryList<DxContextMenuComponent>();
    contextMenus.reset([contextMenu1, contextMenu2] as DxContextMenuComponent[]);

    component.contextMenus = contextMenus;
    component.fittingsList = [fittingItem1];
    component.dxSelectBox.opened = true;
    component.onDocumentClick(new MouseEvent('click'));

    expect(contextMenu1.visible).toBe(false);
    expect(contextMenu2.visible).toBe(false);
  });

  it('should close all other context menus on context menu showing', () => {
    const contextMenu1 = { visible: true };
    const contextMenu2 = { visible: true };
    const item: Item = {
      name: 'Test Item',
      imageDescriptionType: ImageDescriptionType.INN,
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
      pushParameters: "",
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    };
    const contextMenus = new QueryList<DxContextMenuComponent>();
    contextMenus.reset([contextMenu1, contextMenu2] as DxContextMenuComponent[]);

    component.contextMenus = contextMenus;

    component.onContextMenuShowing({ component: contextMenu1 },item);

    expect(contextMenu1.visible).toBe(true);
    expect(contextMenu2.visible).toBe(false);
  });

  it('should set tooltipVisible to false for all fittings except at index i', () => {
    const i = 1;
    component.fittingsList = [fittingItem1, fittingItem2];

    component.tooltipMouseEnter(i);

    expect(component.fittingsList[0].tooltipVisible).toBe(false);
    expect(component.fittingsList[1].tooltipVisible).toBe(false); // because tooltipVisible will be set to true after 500ms
  });

  it('should set tooltipVisible to true for the fitting at index i after 3000ms', () => {
    const cdrSpy = jest.spyOn(component.cdr, 'detectChanges');
    const i = 1;
    component.fittingsList = [fittingItem1, fittingItem2];
    component.showTooltip = true;

    component.tooltipMouseEnter(i);
    jest.advanceTimersByTime(3000);

    expect(component.fittingsList[0].tooltipVisible).toBe(false);
    expect(component.fittingsList[1].tooltipVisible).toBe(true);
    jest.runAllTimers();
    expect(cdrSpy).toHaveBeenCalled();
  });

  it('should hide tooltip for the specified fitting item on mouse leave', () => {
    const cdrSpy = jest.spyOn(component.cdr, 'detectChanges');
    const event = {
      relatedTarget: {
        classList: {
          contains: jest.fn().mockReturnValue(true),
        },
      },
    };
    const index = 0;
    component.fittingsList = [fittingItem1, fittingItem2];

    component.tooltipMouseLeave(event, index);

    expect(component.fittingsList[index].tooltipVisible).toBe(false);
    expect(cdrSpy).toHaveBeenCalled();
  });

  it('should hide tooltip for all fitting items except the specified one on mouse leave', () => {
    const cdrSpy = jest.spyOn(component.cdr, 'detectChanges');
    const event = {
      relatedTarget: {
        classList: {
          contains: jest.fn().mockReturnValue(false),
        },
      },
    };
    const index = 0;
    component.fittingsList = [fittingItem1, fittingItem2];

    component.tooltipMouseLeave(event, index);

    expect(component.fittingsList[0].tooltipVisible).toBe(false);
    expect(component.fittingsList[1].tooltipVisible).toBe(false);
    expect(cdrSpy).toHaveBeenCalled();
  });

  it('should add "Copy" and "Duplicate" to defaultItems for key Dockable', () => {
    component.key = 'sp';
    component.isMenuUpdated = false;
    const item: Item = {
      itemType: 'ElectricalTypeItems',
      isSysQueConnectOn: false,
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      displayPosition: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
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
      isEditViewSettings: false,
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
      pushParameters: "",
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    };
    component.updateMenuItems(item);

    expect(component.defaultItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Duplicate' }),
      ])
    );
  });

  it('should add "Copy" to defaultItems for key AddFittings', () => {
    component.key = 'adf';
    component.isMenuUpdated = false;
    const item: Item = {
      itemType: 'AddDefaultItem',
      isSysQueConnectOn: false,
      shape: 'Conduit',
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      displayPosition: '',
      image: '',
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
      isEditViewSettings: false,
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
      pushParameters: "",
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    };
    component.updateMenuItems(item);

    expect(component.defaultItems).toEqual(expect.arrayContaining([expect.objectContaining({ text: 'Copy' })]));
  });

  it('should add "Copy" and "Duplicate" to defaultItems for key ManageMode', () => {
    component.key = 'src';
    component.isMenuUpdated = false;
    const item: Item = {
      itemType: 'ElectricalTypeItems',
      isSysQueConnectOn: false,
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      displayPosition: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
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
      isEditViewSettings: false,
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
      pushParameters: "",
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    };
    component.updateMenuItems(item);

    expect(component.defaultItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Duplicate' }),
      ])
    );
  });

  it('should not add any value', () => {
    component.defaultItems = [];
    component.isMenuUpdated = true;
    const item: Item = null;

    component.updateMenuItems(item);

    expect(component.defaultItems.length).toBe(0);
  });

  it('should call onContextMenuItemClick method for Download latest fitting case', () => {
    const i: number = 1;
    const $event = { itemData: { text: 'Download Latest Fitting' } };

    component.onContextMenuItemClick($event, fittingItem1, i);

    expect(component.alertType).toBe(AlertType.Info);
    expect(component.loadingMessage).toBe(fittingItem1.name);
  });

  it('should handle "set as default"', () => {
    component.fittingsList = [fittingItem1];
    component.fittingsList = [fittingItem1];
    component.key = 'src';
    const event = { itemData: { text: GlobalConstants.SetAsDefault } };
    const index = 0;
    const spy1 = jest.spyOn(component.categoryFacade, 'getLocalStorageUpdateForManageDest');
    const spy2 = jest.spyOn(component, 'updateManageDest');
    jest.spyOn(component, 'setRemoveDefaultLogic');
    jest.spyOn(component.categoryFacade, 'getTooltipItemInfo').mockReturnValue([]);

    component.onContextMenuItemClick(event, fittingItem1, index);

    expect(component.setRemoveDefaultLogic).toHaveBeenCalledWith(event, fittingItem1, index);
    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
  });

  it('should handle "remove default"', () => {
    component.fittingsList = [fittingItem1];
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.RemoveDefault } };
    const index = 0;
    jest.spyOn(component, 'setRemoveDefaultLogic');
    jest.spyOn(component.categoryFacade, 'getTooltipItemInfo').mockReturnValue([]);

    component.onContextMenuItemClick(event, fittingItem1, index);

    expect(component.setRemoveDefaultLogic).toHaveBeenCalledWith(event, fittingItem1, index);
  });

  it('should handle SetRemoveDefaultStatesReturnCodes.SetAsDefault or SetRemoveDefaultStatesReturnCodes.RemoveAsDefault', () => {
    component.fittingsList = [fittingItem1];
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.SetAsDefault } };
    const index = 0;
    jest
      .spyOn(component.categoryFacade, 'setRemoveDefaultFitting')
      .mockReturnValue(FittingDefaultReturnCodes.SetAsDefault);
    jest.spyOn(component.categoryFacade, 'getFittings').mockReturnValue([fittingItem1]);
    jest.spyOn(component, 'casesSetOrRemoveDefault');
    jest.spyOn(component, 'updateItemsList');

    component.setRemoveDefaultLogic(event, fittingItem1, index);

    expect(component.casesSetOrRemoveDefault).toHaveBeenCalled();
  });

  it('should handle SetRemoveDefaultStatesReturnCodes.NotAvailable', () => {
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.SetAsDefault } };
    const index = 0;
    jest
      .spyOn(component.categoryFacade, 'setRemoveDefaultFitting')
      .mockReturnValue(FittingDefaultReturnCodes.NotAvailable);
    jest.spyOn(component, 'caseNotAvailableDefault');

    component.setRemoveDefaultLogic(event, fittingItem1, index);

    expect(component.caseNotAvailableDefault).toHaveBeenCalled();
  });

  it('should handle SetRemoveDefaultStatesReturnCodes.NoSystemDef', () => {
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.SetAsDefault } };
    const index = 0;
    jest
      .spyOn(component.categoryFacade, 'setRemoveDefaultFitting')
      .mockReturnValue(FittingDefaultReturnCodes.NoSystemDef);
    jest.spyOn(component, 'caseNoSystemDefDefault');

    component.setRemoveDefaultLogic(event, fittingItem1, index);

    expect(component.caseNoSystemDefDefault).toHaveBeenCalled();
  });

  it('should handle SetRemoveDefaultStatesReturnCodes.Error', () => {
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.SetAsDefault } };
    const index = 0;
    jest.spyOn(component.categoryFacade, 'setRemoveDefaultFitting').mockReturnValue(FittingDefaultReturnCodes.Error);
    jest.spyOn(component, 'caseErrorDefault');

    component.setRemoveDefaultLogic(event, fittingItem1, index);

    expect(component.caseErrorDefault).toHaveBeenCalled();
  });

  it('should handle "delete"', () => {
    component.fittingsList = [fittingItem1];
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Delete } };
    const index = 0;
    jest.spyOn(component, 'deleteItemlogic');

    component.onContextMenuItemClick(event, fittingItem1, index);

    expect(component.deleteItemlogic).toHaveBeenCalled();
  });

  it('should show dialog for delete', () => {
    const itemName: string = 'Test Name';

    component.deleteItemlogic(itemName);

    expect(component.isError).toBeTruthy();
    expect(component.dialogBody).toBe(GlobalConstants.BodyForDeleteFitting);
    expect(component.dialogTitle).toBe(GlobalConstants.TitleForDeleteFitting);
    expect(component.buttonOkOrYes).toBe('YES');
    expect(component.isButtonNoDisabled).toBeFalsy();
    expect(component.rightClickOption).toBe(GlobalConstants.Delete);
    expect(component.itemName).toBe(itemName);
  });

  it('should handle option YES for delete with parameters null', () => {
    component.itemName = null;
    component.selectedSystem = null;
    component.selectedCategory = null;
    jest.spyOn(component, 'caseErrorDelete');

    component.deleteItemYes();

    expect(component.caseErrorDelete).toHaveBeenCalled();
  });

  it('should handle option YES for delete with parameters not null', () => {
    component.itemName = 'Test Name';
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    component.rightClickOption = GlobalConstants.Delete;
    jest.spyOn(component, 'responsesOfDelete');
    const spy = jest.spyOn(component, 'updateManageDest');

    component.deleteItemYes();

    expect(component.rightClickOption).toBe('');
    expect(spy).toHaveBeenCalled();
  });

  it('should handle DeleteItemReturnCodes.Success', () => {
    component.isError = true;
    component.buttonOkOrYes = 'YES';
    component.rightClickOption = GlobalConstants.Delete;
    component.itemName = 'Test Name';
    component.selectedCategory = 'Test Category';
    const spy = jest.spyOn(component, 'updateItemsList');

    component.responsesOfDelete(DeleteItemReturnCodes.Success);

    expect(spy).toHaveBeenCalled();
    expect(component.isError).toBeFalsy();
  });

  it('should handle DeleteItemReturnCodes.NotAvailable', () => {
    component.buttonOkOrYes = 'YES';
    component.rightClickOption = GlobalConstants.Delete;
    component.itemName = 'Test Name';
    component.selectedCategory = 'Test Category';
    const spy = jest.spyOn(component, 'caseNotAvailableDelete');

    component.responsesOfDelete(DeleteItemReturnCodes.NotAvailable);

    expect(spy).toHaveBeenCalled();
  });

  it('should handle DeleteItemReturnCodes.Error', () => {
    component.buttonOkOrYes = 'YES';
    component.rightClickOption = GlobalConstants.Delete;
    component.itemName = 'Test Name';
    component.selectedCategory = 'Test Category';
    const spy = jest.spyOn(component, 'caseErrorDelete');

    component.responsesOfDelete(DeleteItemReturnCodes.Error);

    expect(spy).toHaveBeenCalled();
  });

  it('should set isMenuUpdated to false when onDocumentRightClick is called', () => {
    const mockEvent = new MouseEvent('contextmenu');

    component.onDocumentRightClick(mockEvent);

    expect(component.isMenuUpdated).toBeFalsy();
  });

  it('should set isError to false when button is OK', () => {
    component.buttonOkOrYes = 'OK';
    component.onOkClick();

    expect(component.isError).toBeFalsy();
  });

  it('should update manade dest if key is "src"', () => {
    component.key = 'src';
    const spy = jest.spyOn(component.categoryFacade, 'getLocalStorageUpdateForManageDest');

    component.updateManageDest();

    expect(spy).toHaveBeenCalled();
  });

  it('should call deleteFittingYes when button is YES and option Delete', () => {
    component.buttonOkOrYes = 'YES';
    component.rightClickOption = GlobalConstants.Delete;
    const spy = jest.spyOn(component, 'deleteItemYes');

    component.onOkClick();

    expect(component.isButtonNoDisabled).toBeTruthy();
    expect(spy).toHaveBeenCalled();
  });

  it('should set isError to false and isButtonNoDisabled to true when onNoClick is clicked', () => {
    component.onNoClick();

    expect(component.isError).toBeFalsy();
    expect(component.isButtonNoDisabled).toBeTruthy();
  });

  it('should set dialogTitle and dialogBody when setErrorDialogMessages is called', () => {
    component.setErrorDialogMessages();

    expect(component.dialogTitle).toBe('Unable to download latest fitting');
    expect(component.dialogBody).toBe('Unable to download latest fitting. Please contact administrator');
  });

  it('should set tooltip when updateTootltip is called', () => {
    jest.spyOn(component.categoryFacade, 'getFittings').mockReturnValue([fittingItem1]);
    jest.spyOn(component.categoryFacade, 'getTooltipItemInfo').mockReturnValue([
      { header: 'FittingType', value: fittingItem1.fittingType, valueAsArray: [] },
      { header: 'Angle', value: fittingItem1.angle, valueAsArray: [] },
      { header: 'Connectors', value: fittingItem1.connectors, valueAsArray: [] },
      { header: 'Position', value: fittingItem1.displayPosition, valueAsArray: [] },
      { header: 'Manufacturer', value: fittingItem1.manufacturer, valueAsArray: [] },
      { header: 'Sizes', value: fittingItem1.sizeRange, valueAsArray: [] },
      { header: 'Shape', value: fittingItem1.shape, valueAsArray: [] },
      { header: 'Length', value: fittingItem1.lengthTooltip, valueAsArray: [] },
      { header: 'Service Type', value: fittingItem1.serviceType, valueAsArray: [] },
      { header: 'Service Color', value: fittingItem1.serviceColor, valueAsArray: [] },
      { header: 'Lead Length', value: fittingItem1.leadLength, valueAsArray: [] },
      { header: 'Bend Radius', value: fittingItem1.bendRadius, valueAsArray: [] },
    ]);
    component.fittingsList = [fittingItem1];
    const itemName = 'Test Name';
    const i = 0;

    component.updateTootltip(itemName, i);

    expect(component.fittingsList[i].tooltipItems.length).toBeGreaterThan(0);
  });

  it('should handle "enable"', () => {
    component.fittingsList = [fittingItem1];
    component.fittingsList = [fittingItem1];
    component.key = 'src';
    const event = { itemData: { text: GlobalConstants.Enable } };
    const index = 0;
    const spy1 = jest.spyOn(component.categoryFacade, 'getLocalStorageUpdateForManageDest');
    const spy2 = jest.spyOn(component, 'updateManageDest');
    jest.spyOn(component, 'enableDisableFittingLogic');
    jest.spyOn(component.categoryFacade, 'getTooltipItemInfo').mockReturnValue([]);

    component.onContextMenuItemClick(event, fittingItem1, index);

    expect(component.enableDisableFittingLogic).toHaveBeenCalledWith(event, fittingItem1, index);
    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
  });

  it('should handle "disable"', () => {
    component.fittingsList = [fittingItem1];
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Disable } };
    const index = 0;
    jest.spyOn(component, 'enableDisableFittingLogic');
    jest.spyOn(component.categoryFacade, 'getTooltipItemInfo').mockReturnValue([]);

    component.onContextMenuItemClick(event, fittingItem1, index);

    expect(component.enableDisableFittingLogic).toHaveBeenCalledWith(event, fittingItem1, index);
  });

  it('should handle FittingEnableDisableReturnCodes.SetAsDefault or FittingEnableDisableReturnCodes.RemoveAsDefault', () => {
    component.fittingsList = [fittingItem1];
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Enable } };
    const index = 0;
    jest
      .spyOn(component.categoryFacade, 'enableDisableFitting')
      .mockReturnValue(FittingEnableDisableReturnCodes.Enable);
    jest.spyOn(component.categoryFacade, 'getFittings').mockReturnValue([fittingItem1]);
    jest.spyOn(component, 'casesEnableOrDisable');
    jest.spyOn(component, 'updateItemsList');

    component.enableDisableFittingLogic(event, fittingItem1, index);

    expect(component.casesEnableOrDisable).toHaveBeenCalled();
  });

  it('should handle FittingEnableDisableReturnCodes.NoSystemDef', () => {
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Enable } };
    const index = 0;
    jest
      .spyOn(component.categoryFacade, 'enableDisableFitting')
      .mockReturnValue(FittingEnableDisableReturnCodes.NoSystemDef);
    jest.spyOn(component, 'caseNoSystemDefEnableDisable');

    component.enableDisableFittingLogic(event, fittingItem1, index);

    expect(component.caseNoSystemDefEnableDisable).toHaveBeenCalled();
  });

  it('should handle FittingEnableDisableReturnCodes.Error', () => {
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Enable } };
    const index = 0;
    jest.spyOn(component.categoryFacade, 'enableDisableFitting').mockReturnValue(FittingEnableDisableReturnCodes.Error);
    jest.spyOn(component, 'caseErrorEnableDisable');

    component.enableDisableFittingLogic(event, fittingItem1, index);

    expect(component.caseErrorEnableDisable).toHaveBeenCalled();
  });

  it('should handle Edit', () => {
    component.fittingsList = [fittingItem1];
    component.selectedSystem = 'Test System';
    component.defaultCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Edit } };
    const index = 0;

    component.onContextMenuItemClick(event, fittingItem1, index);

    expect(fittingItem1.isFromEdit).toEqual(true);
  });

  it('should handle Duplicate', () => {
    component.fittingsList = [fittingItem1];
    component.selectedSystem = 'Test System';
    component.defaultCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Duplicate } };
    const index = 0;

    component.onContextMenuItemClick(event, fittingItem1, index);

    expect(fittingItem1.isFromDuplicate).toEqual(true);
  });

  it('should handle Edit', () => {
    component.fittingsList = [fittingItem1];
    component.selectedSystem = 'Test System';
    component.defaultCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Edit } };
    const index = 0;

    component.onContextMenuItemClick(event, fittingItem1, index);

    expect(fittingItem1.isFromEdit).toEqual(true);
  });

  it('should handle Duplicate', () => {
    component.fittingsList = [fittingItem1];
    component.selectedSystem = 'Test System';
    component.defaultCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Duplicate } };
    const index = 0;

    component.onContextMenuItemClick(event, fittingItem1, index);

    expect(fittingItem1.isFromDuplicate).toEqual(true);
  });

  //#region manage mode styling tests
  it('should have the category-container-manage-mode class when in manage mode', () => {
    component.manageMode = true;
    fixture.detectChanges();
    const element = fixture.debugElement.query(By.css('.category-container'));
    expect(element).toBeTruthy();
    const className = element.nativeElement.className;
    expect(className).toContain('category-container');
    expect(className).toContain('category-container-manage-mode');
    //assert default values because Jest doesn't seem to be able to get the computed styles
    const width = window.getComputedStyle(element.nativeElement).width;
    expect(width).toEqual('');
    const height = window.getComputedStyle(element.nativeElement).height;
    expect(height).toEqual('');
  });
  it('should not have the category-container-manage-mode class when not in manage mode', () => {
    component.manageMode = false;
    fixture.detectChanges();
    const element = fixture.debugElement.query(By.css('.category-container'));
    expect(element).toBeTruthy();
    const className = element.nativeElement.className;
    expect(className).toContain('category-container');
    expect(className).not.toContain('category-container-manage-mode');
    //assert default values because Jest doesn't seem to be able to get the computed styles
    const display = window.getComputedStyle(element.nativeElement).display;
    expect(display).toEqual('block');
    const flexDirection = window.getComputedStyle(element.nativeElement).flexDirection;
    expect(flexDirection).toEqual('');
    const height = window.getComputedStyle(element.nativeElement).height;
    expect(height).toEqual('');
    const marginTop = window.getComputedStyle(element.nativeElement).marginTop;
    expect(marginTop).toEqual('');
    const padding = window.getComputedStyle(element.nativeElement).padding;
    expect(padding).toEqual('');
  });

  it('should have the category-img-container-manage-mode class when in manage mode', () => {
    component.manageMode = true;
    fixture.detectChanges();
    const element = fixture.debugElement.query(By.css('.category-img-container-manage-mode'));
    expect(element).toBeTruthy();
    const className = element.nativeElement.className;
    expect(className).toContain('category-img-container');
    expect(className).toContain('category-img-container-manage-mode');
    //assert default values because Jest doesn't seem to be able to get the computed styles
    const width = window.getComputedStyle(element.nativeElement).width;
    expect(width).toEqual('');
    const marginTop = window.getComputedStyle(element.nativeElement).marginTop;
    expect(marginTop).toEqual('');
  });

  it('should not have the category-img-container-manage-mode class when not in manage mode', () => {
    component.manageMode = false;
    fixture.detectChanges();
    const element = fixture.debugElement.query(By.css('.category-img-container'));
    expect(element).toBeTruthy();
    const className = element.nativeElement.className;
    expect(className).toContain('category-img-container');
    expect(className).not.toContain('category-img-container-manage-mode');
    //assert default values because Jest doesn't seem to be able to get the computed styles
    const gap = window.getComputedStyle(element.nativeElement).gap;
    expect(gap).toEqual('');
    const display = window.getComputedStyle(element.nativeElement).display;
    expect(display).toEqual('block');
    const flexDirection = window.getComputedStyle(element.nativeElement).flexDirection;
    expect(flexDirection).toEqual('');
    const flexWrap = window.getComputedStyle(element.nativeElement).flexWrap;
    expect(flexWrap).toEqual('');
    const marginTop = window.getComputedStyle(element.nativeElement).marginTop;
    expect(marginTop).toEqual('');
    const overflowX = window.getComputedStyle(element.nativeElement).overflowX;
    expect(overflowX).toEqual('');
    const overflowY = window.getComputedStyle(element.nativeElement).overflowY;
    expect(overflowY).toEqual('');
    const maxHeight = window.getComputedStyle(element.nativeElement).maxHeight;
    expect(maxHeight).toEqual('');
    const height = window.getComputedStyle(element.nativeElement).height;
    expect(height).toEqual('80vh');
    const width = window.getComputedStyle(element.nativeElement).width;
    expect(width).toEqual('');
    const minHeight = window.getComputedStyle(element.nativeElement).minHeight;
    expect(minHeight).toEqual('');
  });

  it('should update the localStorage with the updated copiedFitting array', () => {
    // Arrange
    component.key = 'src';
    const value = 'copy';
    const imgElement = document.createElement('img');
    imgElement.id = 's_testPosition-src';
    const divElement = document.createElement('div');
    divElement.id = 's_testPosition-src-d';
    document.body.appendChild(imgElement);
    document.body.appendChild(divElement);
    const localStorageUpdateSpy = jest.spyOn(component.categoryFacade, 'updateLocalStorage');

    // Act
    component.setStyle(value, item);

    // Assert
    expect(localStorageUpdateSpy).toHaveBeenCalledWith(GlobalConstants.CopiedItems, component.copiedItemNameList);
  });

  it('should add the fitting displayPosition to copiedFitting array and update styles when value is "copy"', () => {
    // Arrange
    const value = 'copy';
    component.copiedItemNameList = [];
    component.key = 'adf';
    const imgElement = document.createElement('img');
    imgElement.id = 's_testPosition-adf';
    const divElement = document.createElement('div');
    divElement.id = 's_testPosition-adf-d';
    document.body.appendChild(imgElement);
    document.body.appendChild(divElement);
    const spy = jest.spyOn(component.categoryFacade, 'getLocalStorageUpdateForCopiedItems').mockReturnValue([]);
    // Act
    component.setStyle(value, item);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should reset style and call ifReplace if cancel is false', () => {
    const fitting = mockCategoryScopeFacade.getLocalStorageUpdateForCopiedItems();
    const replaceItemSpy = jest.spyOn(component, 'replaceItems');

    component.resetStyle(fittingItem1, false);

    expect(replaceItemSpy).toHaveBeenCalledWith(fitting);
  });

  it('should call updateLocalStorage with correct parameters when addFittingClickedNotification is called', () => {
    const updateLocalStorageSpy = jest.spyOn(mockCategoryScopeFacade, 'updateLocalStorage');

    component.addFittingClickedNotification();

    expect(updateLocalStorageSpy).toHaveBeenCalled();
  });

  it('should return correct tooltip data', () => {
    const item: Item = {
      ...fittingItem1,
      name: 'Test Name',
      displayPosition: 'Test Position',
      tooltipVisible: true
    };
    const key = 'key1';

    const expectedTooltipItems = [];
    mockCategoryScopeFacade.getTooltipItemInfo.mockReturnValue(expectedTooltipItems);

    const result = component.getTooltipInputData(item, key);

    expect(result).toEqual({
      tooltipItems: expectedTooltipItems,
      fittingName: 'Test Name',
      target: '#s_Test Position-key1',
      isHidden: true
    });

    expect(mockCategoryScopeFacade.getTooltipItemInfo).toHaveBeenCalledWith(item, component.defaultCategory);
  });

  it('should handle when tooltipVisible is false', () => {
    const item: Item = {
      ...fittingItem1,
      name: 'Test Name',
      displayPosition: 'Test Position',
      tooltipVisible: false
    };
    const key = 'key1';

    const expectedTooltipItems = [];
    mockCategoryScopeFacade.getTooltipItemInfo.mockReturnValue(expectedTooltipItems);

    const result = component.getTooltipInputData(item, key);

    expect(result).toEqual({
      tooltipItems: expectedTooltipItems,
      fittingName: 'Test Name',
      target: '#s_Test Position-key1',
      isHidden: false
    });

    expect(mockCategoryScopeFacade.getTooltipItemInfo).toHaveBeenCalledWith(item, component.defaultCategory);
  });

  it('should hadle handleStorageEvent', () => {
    const response = {
      Data: {
        ServiceTypes: [],
        ElectricalType: '',
        IsClearence: false,
        PartType: '',
        FittingType: '',
        Angle: '',
        IsWall: false,
        BendType: '',
        ConnectorCount: 0,
        ServiceTypeColor: '',
        LineWeight: '',
        LinePattern: '',
        Length: ''
      },
      ReturnCode: 0,
      DialogType: 0
    };
    const event = new StorageEvent('storage', {
      key: 'familyInformationResponse',
      newValue: JSON.stringify(response),
    });

    component.handleStorageEvent(event);

    expect(mockCategoryScopeFacade.createAddFamilyInformationBasedOnItemType).toBeCalledWith(response.DialogType);
  });
});
