/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxContextMenuComponent } from 'devextreme-angular';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ResultContainerComponent } from './result-container.component';
import { CommonModule } from '@angular/common';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { BehaviorSubject, of } from 'rxjs';
import { ResultContainerFacade } from '../../+state/result-container/result-container-facade';
import { RESULT_CONTAINER_FACADE_TOKEN } from '../../../../../../../../libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/result-container-facade-interface';
import { Discipline, ResultInformation } from '../../models/result-information';
import { GlobalConstants } from '../../constants/global-constants';
import { AddToSystemReturnCodes } from '../../models/add-to-system-return-codes';
import { Subscription } from 'rxjs';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { FormsModule } from '@angular/forms';
import { MockComponent } from 'ng-mocks';
import { SysqueProgressBarComponent } from '../../../../../../shared/ui/src/lib/components/sysque-progress-bar';

describe('ResultContainerComponent', () => {
  let component: ResultContainerComponent;
  let fixture: ComponentFixture<ResultContainerComponent>;
  let cd: ChangeDetectorRef = <ChangeDetectorRef>(<unknown>{
    detectChanges: jest.fn(),
  });

  let facade: ResultContainerFacade = <ResultContainerFacade>(<unknown>{
    getNext: jest.fn().mockReturnValue(of([])),
    selectCurateSearchResult: jest.fn().mockReturnValue(of([])),
    selectLastCurateSearchQuery: jest.fn().mockReturnValue(of(new CurateSearchVm())),
    selectTreeVewResult: jest.fn().mockReturnValue(of([])),
    notifySelectorChange$: new BehaviorSubject(''),
    result$: of([]),
    getLocalStorageUpdate: jest.fn().mockReturnValue(of('')),
    getLocalStorageItem: jest.fn().mockReturnValue(''),
    updateLocalStorage: jest.fn(),
    addToSystem: jest.fn(),
    getAddFittingState: jest.fn(),
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [
        ResultContainerComponent,
        MockComponent(SysqueProgressBarComponent),
        MockComponent(DxContextMenuComponent),
      ],
      imports: [CommonModule, FormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: RESULT_CONTAINER_FACADE_TOKEN, useValue: facade },
        { provide: ChangeDetectorRef, useValue: cd },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should unsubscribe from resultInformationSub$ when component is destroyed', () => {
    const mockSubscription: Subscription = { unsubscribe: jest.fn() } as any;
    component.resultInformationSub$ = mockSubscription;
    const spy = jest.spyOn(component.resultInformationSub$, 'unsubscribe');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });

  it('should unsubscribe from treeViewResultInformationSub$ when component is destroyed', () => {
    const mockSubscription: Subscription = { unsubscribe: jest.fn() } as any;
    component.treeViewResultInformationSub$ = mockSubscription;
    const spy = jest.spyOn(component.treeViewResultInformationSub$, 'unsubscribe');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });

  it('should subscribe to localStorage updates on init', () => {
    const spy = jest.spyOn(component, 'subscribeToLocalStorageUpdates');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should subscribe to lastCurateSearchQuery on init', () => {
    const spy = jest.spyOn(component, 'subscribeToLastCurateSearchQuery');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should subscribe to selector changes on init', () => {
    const spy = jest.spyOn(component, 'subscribeToSelectorChanges');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should handle resultLength update when subscribeToLocalStorageUpdates is called', () => {
    const handleResultLengthUpdateSpy = jest.spyOn(component, 'handleResultLengthUpdate');
    facade.getLocalStorageUpdate = jest.fn().mockReturnValue(of('resultLength'));
    component.subscribeToLocalStorageUpdates();
    expect(handleResultLengthUpdateSpy).toHaveBeenCalled();
  });

  it('should handle resultState update when subscribeToLocalStorageUpdates is called', () => {
    const handleResultStateUpdateSpy = jest.spyOn(component, 'handleResultStateUpdate');
    facade.getLocalStorageUpdate = jest.fn().mockReturnValue(of('resultState'));
    component.subscribeToLocalStorageUpdates();
    expect(handleResultStateUpdateSpy).toHaveBeenCalled();
  });

  it('should update lastCurateSearchQuery when subscribeToLastCurateSearchQuery is called', () => {
    const lastCurateSearchQuery = new CurateSearchVm();
    facade.selectLastCurateSearchQuery = jest.fn().mockReturnValue(of(lastCurateSearchQuery));
    component.subscribeToLastCurateSearchQuery();
    expect(component.lastCurateSearchQuery).toEqual(lastCurateSearchQuery);
  });

  it('should update resultInformation when subscribeToSelectorChanges is called', () => {
    const resultInformation = [new ResultInformation()];
    facade.result$ = of(resultInformation);
    component.subscribeToSelectorChanges();
    expect(component.resultInformation).toEqual(resultInformation);
  });

  it('should add the next 100 elements to resultInformation and remove them from resultsFromCurate', () => {
    component.resultInformation = [];
    component.resultsFromCurate = Array.from({ length: 150 }, () => new ResultInformation());
    component.getNext();
    expect(component.resultInformation.length).toBe(100);
    expect(component.resultsFromCurate.length).toBe(50);
  });

  it('should add all elements to resultInformation if resultsFromCurate has exactly 100 elements', () => {
    component.resultInformation = [];
    component.resultsFromCurate = Array.from({ length: 100 }, () => new ResultInformation());
    component.getNext();
    expect(component.resultInformation.length).toBe(100);
    expect(component.resultsFromCurate.length).toBe(0);
  });

  it('should add all elements to resultInformation if resultsFromCurate has fewer than 100 elements', () => {
    component.resultInformation = [];
    component.resultsFromCurate = Array.from({ length: 50 }, () => new ResultInformation());
    component.getNext();
    expect(component.resultInformation.length).toBe(50);
    expect(component.resultsFromCurate.length).toBe(0);
  });

  it('should do nothing if resultsFromCurate is empty', () => {
    component.resultInformation = [];
    component.resultsFromCurate = [];
    component.getNext();
    expect(component.resultInformation.length).toBe(0);
    expect(component.resultsFromCurate.length).toBe(0);
  });

  it('should update resultInformation when notifySelectorChange$ emits SELECTED_TAB_CURATE_SEARCH', () => {
    // Arrange
    const testResultInformation = null;
    component.resultInformation = [];
    component.resultsFromCurate = [];
    facade.notifySelectorChange$ = new BehaviorSubject('');

    // Act
    facade.selectCurateSearchResult = jest.fn().mockReturnValue(of(testResultInformation));
    component.ngOnInit();

    // Assert
    expect(component.resultInformation.length).toBe(1);
  });

  it('should clear resultInformation when notifySelectorChange$ emits SELECTED_TAB_TREE_VIEW', () => {
    facade.notifySelectorChange$.next(GlobalConstants.SELECTED_TAB_TREE_VIEW);
    component.ngOnInit();
    expect(component.resultInformation).toEqual([]);
  });

  it('should update item properties and call addToSystem', () => {
    const item = {
      NameResult: 'test',
      Image: 'test.jpg',
      ImagePath: 'path',
      ManufacturerResult: '',
      Path: 'test/path',
      FittingId: 123,
      FittingIdNumber: '123',
      Discipline: Discipline.Hangers,
    };
    const event = {
      itemData: {
        text: 'Add to system',
      },
    };
    jest.spyOn(facade, 'getLocalStorageItem').mockReturnValue({
      categoryList: [{ tabName: 'test', isCustomContent: 'true', tabType: 'custom' }],
      selectedCategory: 'test',
    });

    if (!component.addFittingState) {
      component.addFittingState = {} as SysqueElectricalState;
    }

    component.addFittingState.categoryList = [{ tabName: 'test', isCustomContent: 'true', tabType: 'custom' }];
    component.addFittingState.selectedCategory = 'test';
    component.itemClick(event, item);
    expect(component.item.descriptionInstance).toBe('test');
    expect(component.item.id).toBe('123');
    expect(component.item.image).toBe('test.jpg');
    expect(component.item.name).toBe('test');
    expect(component.resultContainerFacade.addToSystem).toHaveBeenCalled();
  });

  it('should not call addToSystem if the option clicked is Sizes', () => {
    const item = {
      NameResult: 'test',
      Image: 'test.jpg',
      ImagePath: 'path',
      ManufacturerResult: '',
      Path: 'test/path',
      FittingId: 123,
      FittingIdNumber: '123',
      Discipline: Discipline.Hangers,
    };
    const event = {
      itemData: {
        text: 'Sizes',
      },
    };

    component.itemClick(event, item);

    expect(component.resultContainerFacade.addToSystem).not.toHaveBeenCalled();
  });

  it('should return early if event key is not addToSystemResponse', () => {
    const event = new StorageEvent('storage', { key: 'test' });
    component.handleStorageEvent(event);
    expect(component.resultContainerFacade.updateLocalStorage).not.toHaveBeenCalled();
  });

  it('should return early if event newValue is empty', () => {
    const event = new StorageEvent('storage', { key: 'addToSystemResponse', newValue: '' });
    component.handleStorageEvent(event);
    expect(component.resultContainerFacade.updateLocalStorage).not.toHaveBeenCalled();
  });

  it('should update local storage for each AddToSystemReturnCodes case', () => {
    const cases = [
      { code: AddToSystemReturnCodes.BackupFamily, message: GlobalConstants.BACKUP_FAMILY },
      { code: AddToSystemReturnCodes.NotMetricFamily, message: GlobalConstants.NOT_METRIC_FAMILY },
      { code: AddToSystemReturnCodes.NotImperialFamily, message: GlobalConstants.NOT_IMPERIAL_FAMILY },
      { code: AddToSystemReturnCodes.FileNotAvailable, message: GlobalConstants.FILE_NOT_AVAILABLE },
      { code: AddToSystemReturnCodes.InternetConnection, message: GlobalConstants.INTERNET_CONNECTION },
      { code: AddToSystemReturnCodes.AlreadyExist, message: GlobalConstants.ALREADY_EXIST },
      { code: AddToSystemReturnCodes.BuildingLayoutTab, message: GlobalConstants.BUILDING_LAYOUT_TAB },
      {
        code: AddToSystemReturnCodes.AccessoriesCustomContentTab,
        message: GlobalConstants.ACCESORIES_CUSTOM_CONTENT_TAB,
      },
      { code: AddToSystemReturnCodes.AssembliesTab, message: GlobalConstants.ASSEMBLIES_TAB },
      { code: AddToSystemReturnCodes.CustomContentTab, message: GlobalConstants.CUSTOM_CONTENT_TAB },
      { code: AddToSystemReturnCodes.AccessoriesTab, message: GlobalConstants.ACCESORIES_TAB },
      { code: AddToSystemReturnCodes.ConduitFieldFabTab, message: GlobalConstants.CONDUIT_FIELD_FAB_TAB },
      { code: AddToSystemReturnCodes.LadderCableTrayTab, message: GlobalConstants.LADDER_CABLE_TRAY_TAB },
      { code: AddToSystemReturnCodes.ClearanceFittings, message: GlobalConstants.CLEARANCE_FITTINGS },
      { code: AddToSystemReturnCodes.ChannelCableTray, message: GlobalConstants.CHANNEL_CABLE_TRAY },
      { code: AddToSystemReturnCodes.WireMeshCableTray, message: GlobalConstants.WIRE_MESH_CABLE_TRAY },
      { code: AddToSystemReturnCodes.FamilyNotFound, message: GlobalConstants.FAMILY_NOT_FOUND },
      { code: AddToSystemReturnCodes.UpdatedFamilies, message: GlobalConstants.UPDATED_FAMILIES },
      { code: AddToSystemReturnCodes.Error, message: GlobalConstants.ERROR },
      { code: AddToSystemReturnCodes.WrongTab, message: GlobalConstants.WRONG_TAB },
      { code: AddToSystemReturnCodes.JunctionBox, message: GlobalConstants.JUNCTION_BOX },
    ];

    cases.forEach(({ code, message }) => {
      component.getWarningMessage(code);

      expect(component.resultContainerFacade.updateLocalStorage).toHaveBeenCalledWith(
        GlobalConstants.ADD_TO_SYSTEM_ALERT,
        message
      );
    });
  });

  it('should set item properties', () => {
    component.item = {
      descriptionInstance: 'Test description',
      descriptionType: 'Test description type',
      id: 'Test id',
      isDefault: false,
      displayPosition: '',
      image: 'Test image',
      isDisabled: false,
      tooltipItems: [],
      name: 'Test name',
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
      defaultFor: '',
      position: '',
      specId: '',
      imageDescriptionType: ImageDescriptionType.IDS,
      itemPath: '',
      centerRadius: '',
      height: '',
    };

    const item = component.setItemProperties();

    expect(item.descriptionInstance).toBe(component.item.descriptionInstance);
    expect(item.id).toBe(component.item.id);
    expect(item.image).toBe(component.item.image);
    expect(item.name).toBe(component.item.name);
  });
});
