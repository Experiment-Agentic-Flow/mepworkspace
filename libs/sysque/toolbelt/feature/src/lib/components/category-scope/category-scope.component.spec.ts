/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { CategoryScopeComponent } from './category-scope.component';
import {
  DxButtonComponent,
  DxContextMenuComponent,
  DxPopupComponent,
  DxProgressBarComponent,
  DxSelectBoxComponent,
  DxTooltipComponent,
} from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, QueryList, provideZoneChangeDetection } from '@angular/core';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { By } from '@angular/platform-browser';
import { CATEGORY_SCOPE_FACADE_TOKEN } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/category-scope-facade-interface';
import { BehaviorSubject, of } from 'rxjs';
import { FittingDefaultReturnCodes } from '../../models/fitting-default-return-codes';
import { GlobalConstants } from '../../constants/global-constants';
import { FittingEnableDisableReturnCodes } from '../../models/fitting-enable-disable-return-codes';
import { DeleteItemReturnCodes } from '../../models/delete-item-return-codes';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { IImageLabel } from '../../models/image-label-interface';
import { DockableDrawingObject } from '../../models/dockable-drawing-object';
import { IFamilyInformationItem } from '../add-family-information/add-family-information-types';
import { SysQueCopyPasteService } from '../../../../../utils/src/lib/sysque-copy-paste/sysque-copy-paste.service';
import { AcrylicSurfaceService } from '../../acrylic-surface/acrylic-surface.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SysqueTooltipComponent } from '../../../../../../shared/ui/src/lib/components/sysque-tooltip';
import { AddFittingBtnComponent } from '../add-fitting-btn';
import { SysqueAlertComponent } from '../../../../../../shared/ui/src/lib/components/sysque-alert';
import { MockComponent } from 'ng-mocks';
import { SysqueNumberBoxVM } from '../../../../../../shared/ui/src/lib/models/sysque-number-box-vm';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { ItemReorderInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item-reorder-info';
import { DxoSeriesTemplateComponent } from 'devextreme-angular/ui/nested';
import { SysqueProgressBarComponent } from '../../../../../../shared/ui/src/lib/components/sysque-progress-bar';
import { SysQueContextMenuComponent } from '../../../../../../shared/ui/src/lib/components/sysque-context-menu';
import { SysqueGaugeTakeOffServiceComponent } from './sysque-gauge-take-off-service';

describe('CategoryScopeComponent', () => {
  let component: CategoryScopeComponent;
  let fixture: ComponentFixture<CategoryScopeComponent>;
  let acrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;
  const dockedState = {
    selectedSystem: 'system',
    selectedCategory: 'category',
    onlyFittingProcess: false,
    isHangerNeeded: false,
    isSysQueConnectOn: false,
  };

  const facade = {
    registerControllers: jest.fn(),
    sendDrawingOptions: jest.fn().mockReturnValue(of(true)),
    tooltipMouseEnter: jest.fn(),
    getLocalStorageUpdate: jest.fn().mockReturnValue(new BehaviorSubject<string>('test')),
    updateMenuItems: jest.fn(),
    menuItemsUpdate: jest.fn().mockReturnValue([{ text: 'Copy' }, { text: 'Duplicate' }]),
    getFittings: jest.fn().mockReturnValue([]),
    downloadFitting: jest.fn(),
    setRemoveDefaultFitting: jest.fn().mockReturnValue(FittingDefaultReturnCodes.SetAsDefault),
    getTooltipItemInfo: jest.fn().mockReturnValue([]),
    enableDisableFitting: jest.fn().mockReturnValue(FittingEnableDisableReturnCodes.Enable),
    getLocalStorageUpdateForCopiedItems: jest.fn().mockReturnValue([]),
    updateLocalStorage: jest.fn().mockReturnValue([]),
    deleteItem: jest.fn().mockRejectedValue(DeleteItemReturnCodes.Success),
    getAddFamilyInformationDialogType: jest.fn().mockReturnValue(''),
    createAddFamilyInformationBasedOnItemType: jest.fn().mockReturnValue([]),
    getLocalStorage: jest.fn(),
    getSysqueConnectState: jest.fn().mockReturnValue(true),
    getDockedState: jest.fn().mockReturnValue(dockedState),
    updateManageDestStateFittingListPropertyForCopiedItem: jest.fn(),
    getSrcState: jest.fn().mockReturnValue(dockedState),
    updateManageSrcStateFittingListProperty: jest.fn(),
    updateLocalStorageForEditDuplicateAlert: jest.fn(),
    updateManageDestStateFittingListProperty: jest.fn(),
    saveNewFittingsOrder: jest.fn(),
    isTooltipOn: jest.fn().mockReturnValue(of(true)),
    showReportIssue: jest.fn().mockReturnValue(of(null)),
    windowKey: {
      next: jest.fn(),
    },
  };

  const copyPasteService = {
    setCopiedItemsName: jest.fn(),
    copiedItemsName$: of(['item1', 'item2', 'item3']),
  };

  const fittingItem1: Item = {
    descriptionInstance: 'Test Description',
    descriptionType: 'Test Description',
    angle: '45',
    connectors: '2',
    displayPosition: '4',
    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',
    serviceTypeColor: 'Test Service Color',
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
    distFromCoupling: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorHangerRodLength: '',
    errorHangerColor: '',
    rodDiameter: '',
    noOverride: false,
    tooltipVisible: true,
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
    height: '',
  };

  const famInfoItem = fittingItem1 as IFamilyInformationItem;

  const fittingItem2: Item = {
    descriptionInstance: 'Test Description',
    descriptionType: 'Test Description',
    angle: '45',
    connectors: '2',
    displayPosition: 'Test Position',
    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',
    serviceTypeColor: 'Test Service Color',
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
    distFromCoupling: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorHangerRodLength: '',
    errorHangerColor: '',
    rodDiameter: '',
    noOverride: false,
    tooltipVisible: false,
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
    height: '',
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
  };

  afterEach(() => {
    jest.clearAllMocks();
    jest.clearAllTimers();
    clearTimeout(component.tooltipTimeout);
  });

  beforeEach(async () => {
    acrylicSurfaceService = {
      show: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    await TestBed.configureTestingModule({
      declarations: [
        CategoryScopeComponent,
        MockComponent(DxContextMenuComponent),
        MockComponent(DxSelectBoxComponent),
        MockComponent(DxoSeriesTemplateComponent),
        MockComponent(DxProgressBarComponent),
        MockComponent(DxPopupComponent),
        MockComponent(SysqueTooltipComponent),
        MockComponent(AddFittingBtnComponent),
        MockComponent(SysqueAlertComponent),
        MockComponent(SysqueProgressBarComponent),
        MockComponent(SysQueContextMenuComponent),
        MockComponent(SysqueGaugeTakeOffServiceComponent),
        MockComponent(DxTooltipComponent),
      ],
      imports: [CommonModule, FormsModule, MockComponent(DxButtonComponent)],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: CATEGORY_SCOPE_FACADE_TOKEN, useValue: facade },
        { provide: SysQueCopyPasteService, useValue: copyPasteService },
        { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
        provideZoneChangeDetection(),
      ],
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
    jest.spyOn(facade, 'isTooltipOn').mockReturnValue(of(true));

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
    const spy = jest.spyOn(facade, 'sendDrawingOptions').mockReturnValue(of(true));

    component.onItemClick(item);

    expect(spy).not.toHaveBeenCalled();
  });

  it('should send drawing options if key is "sp"', () => {
    component.key = 'sp';
    const ctNumberText: SysqueNumberBoxVM[] = [
      {
        label: 'Label 1',
        value: 42,
        isMetric: true,
        isAngle: false,
        height: '100px',
        width: '200px',
      },
      {
        label: 'Label 2',
        value: 84,
        isMetric: false,
        isAngle: true,
        height: '150px',
        width: '250px',
      },
    ];
    const item: Item = {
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
    const mockCheckBoxConfigs = [
      { order: 2, label: 'Circuit B', checked: true },
      { order: 1, label: 'Circuit A', checked: true },
      { order: 3, label: 'Circuit C', checked: true },
    ];
    const expectedCheckBoxConfigs = 'Circuit A_Circuit B_Circuit C';
    const dockedState = {
      selectedSystem: 'system',
      selectedCategory: 'Conduit',
      onlyFittingProcess: false,
      isHangerNeeded: false,
      isSysQueConnectOn: false,
      projectName: 'projectName',
      panelName: 'panelName',
      wirefillSpec: 'wirefillSpec',
      checkBoxConfigs: mockCheckBoxConfigs,
      cableTrayNumberText: ctNumberText,
      takeOffLength: '',
    };
    component.showTakeOffDialog = false;
    component.selectedTakeOffItem = item;
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(dockedState);
    const spy = jest.spyOn(facade, 'sendDrawingOptions').mockReturnValue(of(true));
    jest.spyOn(facade, 'getSysqueConnectState').mockReturnValue(true);
    component.onItemClick(item);

    const expectedDrawingObject: DockableDrawingObject = {
      systemSelected: dockedState.selectedSystem,
      categorySelected: dockedState.selectedCategory,
      itemName: item.name,
      itemType: item.itemType,
      isProcessOnlyFitting: dockedState.onlyFittingProcess,
      isSysQueConnectOn: true,
      isHangerNeeded: dockedState.isHangerNeeded,
      projectName: dockedState.projectName,
      panelName: dockedState.panelName,
      wireFillSpec: dockedState.wirefillSpec,
      circuits: expectedCheckBoxConfigs,
      cableTrayNumberText: dockedState.cableTrayNumberText,
      takeOffLength: '',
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
      itemPath: '',
      centerRadius: '',
      height: '',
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
      itemPath: '',
      centerRadius: '',
      height: '',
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
      itemPath: '',
      centerRadius: '',
      height: '',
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
      itemPath: '',
      centerRadius: '',
      height: '',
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
    component.fittingList = [fittingItem1];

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
    component.fittingList = [fittingItem1];
    component.dxSelectBox.opened = true;
    component.onDocumentClick(new MouseEvent('click'));

    expect(contextMenu1.visible).toBe(false);
    expect(contextMenu2.visible).toBe(false);
  });

  it('should close all other context menus on context menu showing', async () => {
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
      itemPath: '',
      centerRadius: '',
      height: '',
    };
    const contextMenus = new QueryList<DxContextMenuComponent>();
    contextMenus.reset([contextMenu1, contextMenu2] as DxContextMenuComponent[]);

    component.contextMenus = contextMenus;

    await component.onContextMenuShowing({ component: contextMenu1 }, item);

    expect(contextMenu1.visible).toBe(true);
    expect(contextMenu2.visible).toBe(false);
  });

  it('should set tooltipVisible to false for all fittings except at index i', () => {
    const i = 1;
    component.fittingList = [fittingItem1, fittingItem2];

    component.tooltipMouseEnter(i);

    expect(component.fittingList[0].tooltipVisible).toBe(false);
    expect(component.fittingList[1].tooltipVisible).toBe(false); // because tooltipVisible will be set to true after 500ms
  });

  it('should set tooltipVisible to true for the fitting at index i after 3000ms', () => {
    const cdrSpy = jest.spyOn(component.cdr, 'markForCheck');
    const i = 1;
    component.fittingList = [fittingItem1, fittingItem2];
    component.showTooltip = true;
    jest.useFakeTimers();

    component.tooltipMouseEnter(i);
    jest.advanceTimersByTime(3000);

    expect(component.fittingList[0].tooltipVisible).toBe(false);
    expect(component.fittingList[1].tooltipVisible).toBe(true);
    jest.runAllTimers();
    expect(cdrSpy).toHaveBeenCalled();
  });

  it('should hide tooltip for the specified fitting item on mouse leave', () => {
    const cdrSpy = jest.spyOn(component.cdr, 'markForCheck');
    const event = {
      relatedTarget: {
        classList: {
          contains: jest.fn().mockReturnValue(true),
        },
      },
    };
    const index = 0;
    component.fittingList = [fittingItem1, fittingItem2];

    component.tooltipMouseLeave(event, index);

    expect(component.fittingList[index].tooltipVisible).toBe(false);
    expect(cdrSpy).toHaveBeenCalled();
  });

  it('should hide tooltip and clear hoveredItemIndex after timeout', () => {
    const cdrSpy = jest.spyOn(component.cdr, 'markForCheck');

    // Use fake timers to control the setTimeout function
    jest.useFakeTimers();

    // Spy on the window.setTimeout function
    const setTimeoutSpy = jest.spyOn(window, 'setTimeout');

    const event = {
      relatedTarget: { classList: { contains: jest.fn().mockReturnValue(false) }, closest: jest.fn() },
    };

    // Initialize fittingList with at least one element
    component.fittingList = [fittingItem1];

    // Set hoveredItemIndex to 0 to simulate an active item
    component.hoveredItemIndex = 0;

    // Call the method
    component.tooltipMouseLeave(event, 0);

    // Check if setTimeout has been called
    expect(setTimeoutSpy).toHaveBeenCalled();

    // Fast-forward the timers
    jest.runAllTimers();

    // Check if the tooltip visibility was set to false after the timeout
    expect(component.fittingList[0].tooltipVisible).toBe(false);

    // Check if hoveredItemIndex is cleared
    expect(component.hoveredItemIndex).toBeNull();

    // Check if detectChanges was called
    expect(cdrSpy).toHaveBeenCalled();

    // Cleanup spies
    setTimeoutSpy.mockRestore();
  });

  it('should clear the tooltip timeout if it is set', () => {
    component.tooltipTimeout = setTimeout(() => {}, 1000);
    jest.spyOn(window, 'clearTimeout');

    component.tooltipContainerMouseEnter();

    expect(clearTimeout).toHaveBeenCalledWith(component.tooltipTimeout);
  });

  it('should not call clearTimeout if tooltipTimeout is not set', () => {
    component.tooltipTimeout = null;
    jest.useFakeTimers();
    jest.spyOn(window, 'clearTimeout');

    component.tooltipContainerMouseEnter();

    expect(clearTimeout).not.toHaveBeenCalled();
  });

  it('should hide tooltip and reset hoveredItemIndex on mouse leave', () => {
    // Arrange
    component.hoveredItemIndex = 0;
    fittingItem1.tooltipVisible = true;
    component.fittingList = [fittingItem1];

    // Act
    component.tooltipContainerMouseLeave();
    jest.advanceTimersByTime(1000);

    // Assert
    expect(component.fittingList[0].tooltipVisible).toBe(false);
    expect(component.hoveredItemIndex).toBeNull();
  });

  it('should add "Copy" and "Duplicate" to defaultItems for key Dockable', async () => {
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
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: '',
    };

    await component.updateMenuItems(item);

    expect(component.defaultItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Duplicate' }),
      ])
    );
  });

  it('should add "Copy" to defaultItems for key AddFittings', async () => {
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
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: '',
    };

    await component.updateMenuItems(item);

    expect(component.defaultItems).toEqual(expect.arrayContaining([expect.objectContaining({ text: 'Copy' })]));
  });

  it('should add "Copy" and "Duplicate" to defaultItems for key ManageMode', async () => {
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
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: '',
    };

    await component.updateMenuItems(item);

    expect(component.defaultItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Duplicate' }),
      ])
    );
  });

  it('should not add any value', async () => {
    component.defaultItems = [];
    component.isMenuUpdated = true;
    const item: Item = null;

    await component.updateMenuItems(item);

    expect(component.defaultItems.length).toBe(0);
  });

  it('should call onContextMenuItemClick method for Download latest fitting case', () => {
    const i: number = 1;
    const $event = { itemData: { text: 'Download Latest Fitting' } };

    component.onContextMenuItemClick($event, fittingItem1, i);

    expect(component.progressBarTitle).toBe(GlobalConstants.Downloading);
    expect(component.progressBarBody).toBe(fittingItem1.name);
  });

  it('should handle "set as default"', () => {
    component.fittingList = [fittingItem1];
    component.fittingList = [fittingItem1];
    component.key = 'src';
    const dockedState = {
      selectedSystem: 'system',
      selectedCategory: 'category',
      onlyFittingProcess: false,
      isHangerNeeded: false,
      isSysQueConnectOn: false,
    };
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(dockedState);
    const event = { itemData: { text: GlobalConstants.SetAsDefault } };
    const index = 0;
    jest.spyOn(component, 'setRemoveDefaultLogic');
    jest.spyOn(component.categoryFacade, 'getTooltipItemInfo').mockReturnValue([]);

    component.onContextMenuItemClick(event, fittingItem1, index);

    expect(component.setRemoveDefaultLogic).toHaveBeenCalledWith(event, fittingItem1, index);
  });

  it('should handle "remove default"', () => {
    component.fittingList = [fittingItem1];
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.RemoveDefault } };
    const index = 0;
    jest.spyOn(component, 'setRemoveDefaultLogic');
    jest.spyOn(component.categoryFacade, 'getTooltipItemInfo').mockReturnValue([]);
    jest.spyOn(component.categoryFacade, 'setRemoveDefaultFitting').mockReturnValue(null);
    component.onContextMenuItemClick(event, fittingItem1, index);
    expect(component.setRemoveDefaultLogic).toHaveBeenCalledWith(event, fittingItem1, index);
  });

  it('should handle SetRemoveDefaultStatesReturnCodes.SetAsDefault or SetRemoveDefaultStatesReturnCodes.RemoveAsDefault', async () => {
    component.fittingList = [fittingItem1];
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.SetAsDefault } };
    const index = 0;
    jest
      .spyOn(component.categoryFacade, 'setRemoveDefaultFitting')
      .mockReturnValue(Promise.resolve(FittingDefaultReturnCodes.SetAsDefault));
    jest.spyOn(component.categoryFacade, 'getFittings').mockReturnValue(Promise.resolve([fittingItem1]));
    jest.spyOn(component, 'casesSetOrRemoveDefault');
    jest.spyOn(component, 'updateItemsList');

    await component.setRemoveDefaultLogic(event, fittingItem1, index);

    expect(component.casesSetOrRemoveDefault).toHaveBeenCalled();
  });

  it('should handle SetRemoveDefaultStatesReturnCodes.NotAvailable', async () => {
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.SetAsDefault } };
    const index = 0;
    jest
      .spyOn(component.categoryFacade, 'setRemoveDefaultFitting')
      .mockReturnValue(Promise.resolve(FittingDefaultReturnCodes.NotAvailable));
    jest.spyOn(component, 'caseNotAvailableDefault');

    await component.setRemoveDefaultLogic(event, fittingItem1, index);

    expect(component.caseNotAvailableDefault).toHaveBeenCalled();
  });

  it('should handle SetRemoveDefaultStatesReturnCodes.NoSystemDef', async () => {
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.SetAsDefault } };
    const index = 0;
    jest
      .spyOn(component.categoryFacade, 'setRemoveDefaultFitting')
      .mockReturnValue(Promise.resolve(FittingDefaultReturnCodes.NoSystemDef));
    jest.spyOn(component, 'caseNoSystemDefDefault');

    await component.setRemoveDefaultLogic(event, fittingItem1, index);

    expect(component.caseNoSystemDefDefault).toHaveBeenCalled();
  });

  it('should handle SetRemoveDefaultStatesReturnCodes.Error', async () => {
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.SetAsDefault } };
    const index = 0;
    jest
      .spyOn(component.categoryFacade, 'setRemoveDefaultFitting')
      .mockReturnValue(Promise.resolve(FittingDefaultReturnCodes.Error));
    jest.spyOn(component, 'caseErrorDefault');

    await component.setRemoveDefaultLogic(event, fittingItem1, index);

    expect(component.caseErrorDefault).toHaveBeenCalled();
  });

  it('should handle "delete"', () => {
    component.fittingList = [fittingItem1];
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
    expect(component.buttonName).toBe(GlobalConstants.Yes);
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

    // Mock deleteItem to return an Observable
    jest.spyOn(component.categoryFacade, 'deleteItem').mockReturnValue(of(DeleteItemReturnCodes.Success));

    const spy = jest.spyOn(component, 'updateManageDest');

    component.deleteItemYes();

    expect(component.rightClickOption).toBe('');
    expect(spy).toHaveBeenCalled();
  });

  it('should handle DeleteItemReturnCodes.Success', () => {
    component.isError = true;
    component.buttonName = GlobalConstants.Yes;
    component.rightClickOption = GlobalConstants.Delete;
    component.itemName = 'Test Name';
    component.selectedCategory = 'Test Category';
    const spy = jest.spyOn(component, 'updateItemsList');

    component.responsesOfDelete(DeleteItemReturnCodes.Success);

    expect(spy).toHaveBeenCalled();
    expect(component.isError).toBeFalsy();
  });

  it('should handle DeleteItemReturnCodes.NotAvailable', () => {
    component.buttonName = GlobalConstants.Yes;
    component.rightClickOption = GlobalConstants.Delete;
    component.itemName = 'Test Name';
    component.selectedCategory = 'Test Category';
    const spy = jest.spyOn(component, 'caseNotAvailableDelete');

    component.responsesOfDelete(DeleteItemReturnCodes.NotAvailable);

    expect(spy).toHaveBeenCalled();
  });

  it('should handle DeleteItemReturnCodes.Error', () => {
    component.buttonName = GlobalConstants.Yes;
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

  it('should set isError to false when button is Dismiss', () => {
    component.buttonName = GlobalConstants.Dismiss;
    component.onOkClick();

    expect(component.isError).toBeFalsy();
  });

  it('should call deleteFittingYes when button is YES and option Delete', () => {
    component.buttonName = GlobalConstants.Yes;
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

  it('should set tooltip when updateTootltip is called', async () => {
    jest.spyOn(component.categoryFacade, 'getFittings').mockReturnValue(Promise.resolve([fittingItem1]));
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
      { header: 'Service Color', value: fittingItem1.serviceTypeColor, valueAsArray: [] },
      { header: 'Lead Length', value: fittingItem1.leadLength, valueAsArray: [] },
      { header: 'Bend Radius', value: fittingItem1.bendRadius, valueAsArray: [] },
    ]);
    component.fittingList = [fittingItem1];
    const itemName = 'Test Name';
    const i = 0;

    await component.updateTootltip(itemName, i);

    expect(component.fittingList[i].tooltipItems.length).toBeGreaterThan(0);
  });

  it('should handle "enable"', () => {
    component.fittingList = [fittingItem1];
    component.fittingList = [fittingItem1];
    component.key = 'src';
    const event = { itemData: { text: GlobalConstants.Enable } };
    const index = 0;
    jest.spyOn(component, 'enableDisableFittingLogic');
    jest.spyOn(component.categoryFacade, 'getTooltipItemInfo').mockReturnValue([]);

    component.onContextMenuItemClick(event, fittingItem1, index);

    expect(component.enableDisableFittingLogic).toHaveBeenCalledWith(event, fittingItem1, index);
  });

  it('should handle "disable"', () => {
    component.fittingList = [fittingItem1];
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Disable } };
    const index = 0;
    jest.spyOn(component, 'enableDisableFittingLogic');
    jest.spyOn(component.categoryFacade, 'getTooltipItemInfo').mockReturnValue([]);
    jest
      .spyOn(component.categoryFacade, 'enableDisableFitting')
      .mockReturnValue(Promise.resolve(FittingEnableDisableReturnCodes.Disable));
    component.onContextMenuItemClick(event, fittingItem1, index);
    expect(component.enableDisableFittingLogic).toHaveBeenCalledWith(event, fittingItem1, index);
  });

  it('should handle FittingEnableDisableReturnCodes.SetAsDefault or FittingEnableDisableReturnCodes.RemoveAsDefault', async () => {
    component.fittingList = [fittingItem1];
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Enable } };
    const index = 0;
    jest
      .spyOn(component.categoryFacade, 'enableDisableFitting')
      .mockReturnValue(Promise.resolve(FittingEnableDisableReturnCodes.Enable));
    jest.spyOn(component.categoryFacade, 'getFittings').mockReturnValue(Promise.resolve([fittingItem1]));
    jest.spyOn(component, 'casesEnableOrDisable');
    jest.spyOn(component, 'updateItemsList');

    await component.enableDisableFittingLogic(event, fittingItem1, index);

    expect(component.casesEnableOrDisable).toHaveBeenCalled();
  });

  it('should handle FittingEnableDisableReturnCodes.NoSystemDef', async () => {
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Enable } };
    const index = 0;
    jest
      .spyOn(component.categoryFacade, 'enableDisableFitting')
      .mockReturnValue(Promise.resolve(FittingEnableDisableReturnCodes.NoSystemDef));
    jest.spyOn(component, 'caseNoSystemDefEnableDisable');

    await component.enableDisableFittingLogic(event, fittingItem1, index);

    expect(component.caseNoSystemDefEnableDisable).toHaveBeenCalled();
  });

  it('should handle FittingEnableDisableReturnCodes.Error', async () => {
    component.selectedSystem = 'Test System';
    component.selectedCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Enable } };
    const index = 0;
    jest
      .spyOn(component.categoryFacade, 'enableDisableFitting')
      .mockReturnValue(Promise.resolve(FittingEnableDisableReturnCodes.Error));
    jest.spyOn(component, 'caseErrorEnableDisable');

    await component.enableDisableFittingLogic(event, fittingItem1, index);

    expect(component.caseErrorEnableDisable).toHaveBeenCalled();
  });

  it('should handle Edit', () => {
    component.fittingList = [famInfoItem];
    component.selectedSystem = 'Test System';
    component.defaultCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Edit } };
    const index = 0;

    component.onContextMenuItemClick(event, famInfoItem, index);

    expect(famInfoItem.isFromEdit).toEqual(true);
    expect(acrylicSurfaceService.show).toHaveBeenCalled();
  });

  it('should handle Duplicate', () => {
    component.fittingList = [famInfoItem];
    component.selectedSystem = 'Test System';
    component.defaultCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Duplicate } };
    const index = 0;
    const spy = jest.spyOn(component.categoryFacade, 'updateLocalStorageForEditDuplicateAlert');
    component.onContextMenuItemClick(event, famInfoItem, index);

    expect(spy).toHaveBeenCalledWith(GlobalConstants.SHOW_EDIT_DUPLICATE_ITEM_ALERT, JSON.stringify(true));
  });

  it('should handle Edit', () => {
    component.fittingList = [famInfoItem];
    component.selectedSystem = 'Test System';
    component.defaultCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Edit } };
    const index = 0;
    component.onContextMenuItemClick(event, famInfoItem, index);

    expect(famInfoItem.isFromEdit).toEqual(true);
  });

  it('should handle Duplicate', () => {
    component.fittingList = [famInfoItem];
    component.selectedSystem = 'Test System';
    component.defaultCategory = 'Test Category';
    const event = { itemData: { text: GlobalConstants.Duplicate } };
    const index = 0;

    component.onContextMenuItemClick(event, famInfoItem, index);

    expect(famInfoItem.isFromDuplicate).toEqual(false);
  });

  it('should handle Report Issue', () => {
    // Arrange
    const event = { itemData: { text: GlobalConstants.ReportIssue } };
    const index = 0;
    const dockedState = {
      selectedSystem: 'system',
      selectedCategory: 'category',
      onlyFittingProcess: false,
      isHangerNeeded: false,
      isSysQueConnectOn: false,
    };
    jest.spyOn(component, 'isReportIssueDisabled').mockReturnValue(false);
    component.fittingList = [famInfoItem];
    component.selectedSystem = 'Test System';
    component.defaultCategory = 'Test Category';
    jest.spyOn(component.categoryFacade, 'showReportIssue');
    jest.spyOn(component.categoryFacade, 'getLocalStorage').mockReturnValue(dockedState);

    // Act
    component.onContextMenuItemClick(event, famInfoItem, index);

    // Assert
    expect(component.categoryFacade.showReportIssue).toHaveBeenCalledWith(famInfoItem.id);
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
    expect(height).toEqual('');
    const width = window.getComputedStyle(element.nativeElement).width;
    expect(width).toEqual('');
    const minHeight = window.getComputedStyle(element.nativeElement).minHeight;
    expect(minHeight).toEqual('');
  });

  it('should update the copyPasteService.setCopiedItemsName with the updated copiedFitting array', () => {
    // Arrange
    component.key = 'src';
    const imgElement = document.createElement('img');
    imgElement.id = 's_testPosition-src';
    const divElement = document.createElement('div');
    divElement.id = 's_testPosition-src-d';
    document.body.appendChild(imgElement);
    document.body.appendChild(divElement);
    const spy = jest.spyOn(component.copyPasteService, 'setCopiedItemsName');

    // Act
    component.setStyle(item);

    // Assert
    expect(spy).toHaveBeenCalledWith(component.copiedItemNameList);
  });

  it('should add the fitting displayPosition to copiedFitting array and update styles when value is "copy"', () => {
    // Arrange
    component.copiedItemNameList = [];
    component.key = 'adf';
    const imgElement = document.createElement('img');
    imgElement.id = 's_testPosition-adf';
    const divElement = document.createElement('div');
    divElement.id = 's_testPosition-adf-d';
    document.body.appendChild(imgElement);
    document.body.appendChild(divElement);
    component.copyPasteService.copiedItemsName$ = of([]);
    const spy = jest.spyOn(component.copyPasteService, 'setCopiedItemsName');

    // Act
    component.setStyle(item);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should reset style and call ifReplace if cancel is false', () => {
    component.fittingList = [fittingItem1];
    component.copyPasteService.copiedItemsName$ = of(['s_4']);
    const replaceItemSpy = jest.spyOn(component, 'replaceItems');

    component.resetStyle(fittingItem1, false);

    expect(replaceItemSpy).toHaveBeenCalled();
  });

  it('should call updateLocalStorage with correct parameters when addFittingClickedNotification is called', () => {
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    component.addFittingClickedNotification();

    expect(updateLocalStorageSpy).toHaveBeenCalled();
    expect(acrylicSurfaceService.show).toHaveBeenCalled();
  });

  it('should return correct tooltip data', () => {
    const item: Item = {
      ...fittingItem1,
      name: 'Test Name',
      displayPosition: 'Test Position',
      tooltipVisible: true,
    };
    const key = 'key1';

    const expectedTooltipItems = [];
    facade.getTooltipItemInfo.mockReturnValue(expectedTooltipItems);

    const result = component.getTooltipInputData(item, key);

    expect(result).toEqual({
      tooltipItems: expectedTooltipItems,
      fittingName: 'Test Name',
      target: '#s_Test Position-key1',
      isHidden: true,
    });

    expect(facade.getTooltipItemInfo).toHaveBeenCalledWith(item, component.defaultCategory);
  });

  it('should handle when tooltipVisible is false', () => {
    const item: Item = {
      ...fittingItem1,
      name: 'Test Name',
      displayPosition: 'Test Position',
      tooltipVisible: false,
    };
    const key = 'key1';

    const expectedTooltipItems = [];
    facade.getTooltipItemInfo.mockReturnValue(expectedTooltipItems);

    const result = component.getTooltipInputData(item, key);

    expect(result).toEqual({
      tooltipItems: expectedTooltipItems,
      fittingName: 'Test Name',
      target: '#s_Test Position-key1',
      isHidden: false,
    });

    expect(facade.getTooltipItemInfo).toHaveBeenCalledWith(item, component.defaultCategory);
  });

  it('should not handle any event if event is nyll', () => {
    // Arrange
    const event = null;
    component.isTooltipOn = true;

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(facade.createAddFamilyInformationBasedOnItemType).not.toHaveBeenCalled();
    expect(facade.getAddFamilyInformationDialogType).not.toHaveBeenCalled();
    expect(component.isTooltipOn).toBeTruthy();
  });

  it('should handle FAMILY_INFORMATION_RESPONSE event', () => {
    // Arrange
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
        Length: '',
      },
      ReturnCode: 0,
      DialogType: 0,
    };
    const event = new StorageEvent('storage', {
      key: GlobalConstants.FAMILY_INFORMATION_RESPONSE,
      newValue: JSON.stringify(response),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(facade.createAddFamilyInformationBasedOnItemType).toHaveBeenCalledWith(response.DialogType);
  });

  it('should not handle FAMILY_INFORMATION_RESPONSE event if new value is empty ', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.FAMILY_INFORMATION_RESPONSE,
      newValue: '',
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(facade.createAddFamilyInformationBasedOnItemType).not.toHaveBeenCalled();
  });

  it('should handle SHOW_EDIT_DUPLICATE_ITEM_WINDOW event', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.SHOW_EDIT_DUPLICATE_ITEM_WINDOW,
      newValue: JSON.stringify(true),
    });

    const spy = jest.spyOn(component.categoryFacade, 'getAddFamilyInformationDialogType');

    component.duplicateFitting = fittingItem1 as IFamilyInformationItem;

    component.handleStorageEvent(event);

    expect(spy).toHaveBeenCalledWith(component.duplicateFitting);
  });

  it('should not handle SHOW_EDIT_DUPLICATE_ITEM_WINDOW event if event.newValue is empty', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.SHOW_EDIT_DUPLICATE_ITEM_WINDOW,
      newValue: '',
    });
    component.duplicateFitting = fittingItem1 as IFamilyInformationItem;

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(facade.getAddFamilyInformationDialogType).not.toHaveBeenCalledWith(component.duplicateFitting);
  });

  it('should remove the item from itemIdList and update copyPasteService when cancelClick is called', () => {
    const itemIdList = ['s_1', 's_2', 's_3'];
    const item: Item = { displayPosition: '2', isCopyState: true } as Item;
    const spy = jest.spyOn(component.copyPasteService, 'setCopiedItemsName');

    component.cancelClick(itemIdList, item);

    expect(itemIdList).toEqual(['s_1', 's_3']);
    expect(spy).toHaveBeenCalledWith(['s_1', 's_3']);
    expect(item.isCopyState).toBeFalsy();
  });

  it('should set draggedItemIndex and add dragging class on onDragStart', () => {
    const mockEvent = { currentTarget: document.createElement('div') } as unknown as DragEvent;
    jest.spyOn((mockEvent.currentTarget as HTMLElement).classList, 'add');

    component.onDragStart(mockEvent, 1);

    expect(component.draggedItemIndex).toBe(1);
    expect((mockEvent.currentTarget as HTMLElement).classList.add).toHaveBeenCalledWith('dragging');
  });

  it('should prevent default and add drag-over class on onDragOver', () => {
    const mockEvent = {
      preventDefault: jest.fn(),
      currentTarget: document.createElement('div'),
    } as unknown as DragEvent;
    jest.spyOn((mockEvent.currentTarget as HTMLElement).classList, 'add');

    component.onDragOver(mockEvent);

    expect(mockEvent.preventDefault).toHaveBeenCalled();
    expect((mockEvent.currentTarget as HTMLElement).classList.add).toHaveBeenCalledWith('drag-over');
  });

  it('should reorder items and remove drag-over class on onDrop when indexes are different', () => {
    component.fittingList = [fittingItem1, fittingItem2, item];

    component.draggedItemIndex = 0;
    const mockEvent = {
      preventDefault: jest.fn(),
      currentTarget: document.createElement('div'),
    } as unknown as DragEvent;
    jest.spyOn((mockEvent.currentTarget as HTMLElement).classList, 'remove');
    const reorderSpy = jest.spyOn(component, 'reorderFittings');

    component.onDrop(mockEvent, 1);

    expect(mockEvent.preventDefault).toHaveBeenCalled();
    expect((mockEvent.currentTarget as HTMLElement).classList.remove).toHaveBeenCalledWith('drag-over');
    expect(reorderSpy).toHaveBeenCalledWith(0, 1);

    expect(component.fittingList).toEqual([fittingItem2, fittingItem1, item]);
  });

  it('should not reorder items on onDrop when indexes are the same', () => {
    component.draggedItemIndex = 0;
    const mockEvent = {
      preventDefault: jest.fn(),
      currentTarget: document.createElement('div'),
    } as unknown as DragEvent;
    jest.spyOn((mockEvent.currentTarget as HTMLElement).classList, 'remove');
    const reorderSpy = jest.spyOn(component, 'reorderFittings');

    component.onDrop(mockEvent, 0);

    expect(mockEvent.preventDefault).toHaveBeenCalled();
    expect((mockEvent.currentTarget as HTMLElement).classList.remove).toHaveBeenCalledWith('drag-over');
    expect(reorderSpy).not.toHaveBeenCalled();
  });

  it('should remove drag-over class on onDragLeave', () => {
    const mockEvent = { currentTarget: document.createElement('div') } as unknown as DragEvent;
    jest.spyOn((mockEvent.currentTarget as HTMLElement).classList, 'remove');

    component.onDragLeave(mockEvent);

    expect((mockEvent.currentTarget as HTMLElement).classList.remove).toHaveBeenCalledWith('drag-over');
  });

  it('should reorder fittingList correctly in reorderFittings', fakeAsync(() => {
    // Arrange
    const state = new SysqueElectricalState();
    const items: ItemReorderInfo[] = [
      {
        name: fittingItem2.name,
        itemType: fittingItem2.itemType,
        specId: fittingItem2.specId,
        dispPosition: '1',
        displayPosition: '0,0',
      },
      {
        name: item.name,
        itemType: item.itemType,
        specId: item.specId,
        dispPosition: '2',
        displayPosition: '1,0',
      },
      {
        name: fittingItem1.name,
        itemType: fittingItem1.itemType,
        specId: fittingItem1.specId,
        dispPosition: '3',
        displayPosition: '2,0',
      },
    ];
    state.selectedSystem = 'Test System';
    state.selectedCategory = 'Test Category';
    component.fittingList = [fittingItem1, fittingItem2, item];

    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(state);
    jest.spyOn(facade, 'saveNewFittingsOrder');

    // Act
    component.reorderFittings(0, 2);

    tick();

    // Assert
    expect(component.fittingList).toEqual([fittingItem2, item, fittingItem1]);
    expect(facade.saveNewFittingsOrder).toHaveBeenCalledWith(items, state.selectedSystem, state.selectedCategory);
  }));

  it('should handle tooltip on/off', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.IS_TOOLTIP_ON,
      newValue: JSON.stringify('true'),
    });
    component.isTooltipOn = false;
    component.tooltipTimeout = setTimeout(() => {}, 1000);

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.isTooltipOn).toBeTruthy();
  });

  it('should not handle tooltip on/off if newValue is null', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.IS_TOOLTIP_ON,
      newValue: null,
    });
    component.isTooltipOn = false;
    component.tooltipTimeout = setTimeout(() => {}, 1000);

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.isTooltipOn).toBeFalsy();
  });

  it('should get if report issue is disabled', () => {
    // Arrange
    component.isLicenseValid = false;

    // Act
    const result = component.isReportIssueDisabled(GlobalConstants.ReportIssue);

    // Assert
    expect(result).toBeTruthy();
  });
});
