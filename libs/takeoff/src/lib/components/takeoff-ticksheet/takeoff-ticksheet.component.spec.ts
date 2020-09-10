import { async, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { TakeoffTicksheetComponent } from './takeoff-ticksheet.component';
import { LogsFacade } from '@hcworkspace/logger';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ContentDataService, ContentDataFacade, SearchItemComponent } from '@hcworkspace/content-data';
import { of, EMPTY, BehaviorSubject, Subject } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { DrawingsConfig, DrawingsFacade, DrawingSelectComponent, DrawingScaleComponent } from '@hcworkspace/drawings';
import { DevextremeTestDoublesModule, DxPopupTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { HotkeysService } from 'angular2-hotkeys';
import { MockComponent, MockDirective } from 'ng-mocks';
import { hot } from '@nrwl/angular/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AddTakeoffComponent } from '../add-takeoff/add-takeoff.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import {
  FeatureToggleData,
  Catalog,
  AuditTrailRecord,
  Discriminator,
  DiscriminatorIndustry
} from '@hcworkspace/data-models/estimate-models';
import { LaborUnits } from '@hcworkspace/hcui/estimates/data-access';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { CreateCustomItemService, TakeoffService, TakeoffFacade, StateService } from '@hcworkspace/hcui/takeoff/data-access';
import { ContentSearchDialogComponent } from '../content-search-dialog/content-search-dialog.component';
import { JobItemComponent } from '../job-item/job-item.component';
import { NewSizeComponent } from '../new-size/new-size.component';
import { TakeoffInstructComponent } from '../takeoff-instruct/takeoff-instruct.component';
import { NgSelectComponent } from '@ng-select/ng-select';
import { BusyDirective } from '@hcworkspace/utils-common';
import {
  PicklistsFacade,
  FlatSystemsView,
  TakeoffPartView,
  CreateJobItemModel,
  CustomSizeData
} from '@hcworkspace/hcui/picklist/data-access';

describe('TakeoffTicksheetComponent', () => {
  const mockAuditTrail: AuditTrailRecord[] = [
    {
      id: 'mockId',
      takeoffId: 'takeoffId',
      systemId: 'systemId',
      systemName: 'systemName',
      systemColor: 'systemColor',
      materialName: 'materialName',
      itemId: 'itemId',
      itemName: 'itemName',
      itemType: 'itemType',
      fittingEntryId: 'fittingEntryId',
      flatId: 'flatId',
      userQuantityEdit: false,
      drawingName: 'drawingName',
      jobItem: false,
      customItem: false,
      sizeId: 'sizeId',
      type: 'count',
      quantity: 1,
      unitPrice: 1,
      unitLabor: 1,
      priceTotal: 1,
      laborTotal: 1,
      picklistId: 'picklistId',
      picklistName: 'picklistName',
      estimateId: '2',
      manufacturerName: 'manufacturer',
      isValid: true,
      sortOrder: new Date(),
      version: 1,
      catalogueNumber: 'catalogNr'
    }
  ];

  const takeOffPartStub = {
    fittingEntryId: '',
    itemName: '',
    shortDescription: '',
    materialName: '',
    installType: '',
    type: '',
    sizes: [],
    product: '',
    drawingName: '',
    itemType: '',
    manufacturerName: '',
    catalog: null,
    catalogueNumber: '',
    pricePerUnit: ''
  }

  beforeEach(async(() => {
    const contentDataFacadeStub = <any>{
      tsiItemCode$: EMPTY,
      fittingId$: EMPTY,

      get loaded$() {
        return EMPTY;
      },
      get allContentData$() {
        return of([]);
      },
      get selectedContentData$() {
        return EMPTY;
      },
      get selectedContentId$() {
        return EMPTY;
      },
      get gridColumns$() {
        return EMPTY;
      },
      get itemDetails$() {
        return EMPTY;
      },
      get luckinsItemPrice$() {
        return EMPTY;
      },
      loadAll() {},
      selectRowItem: function() {},
      loadGridColumns() {},
      clearContentData() {},
      fetchPriceForLuckinsItems() {},
      unloadPricing() {}
    };

    const estimatesStub = <any>{
      selectedEstimates$: of(['123']),
      selectedEstimateId$: of('1234'),
      selectedEstimateLabor$: of('Trimble Labor')
    };

    const drawingsFacadeStub = <any>{
      activeDrawingScale$: of(),
      selectedDrawing$: of(),
      allDrawings$: of(),
      isDigitalDrawing$: of()
    };

    const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      companySettings$: of(<any>{ region: 'US', industry: 'Mechanical' })
    };

    const takeoffFacadeStub: TakeoffFacade = <any>{
      get loaded$() {
        return of(false);
      },
      get allTakeoff$() {
        return of(<any>[]);
      },
      get auditTrail$() {
        return of(<any>[]);
      },
      loadTickSheetBusy$: of([]),
      takeoffSaving$: of([]),
      takeoffDeleting$: of([]),
      collapseTicksheetPanel(x: boolean) {},
      isTicksheetCollapsed$: of(false),
      startRun() {},
      updateRun(options, metrics) {},
      cancelNewRun() {},
      runCancelled() {},
      endNewRun() {},
      deleteTakeoff() {},
      get uniqueLuckinsTakeoffItems$() {
        return of(<any>[{ fittingEntryId: '1234', unitPrice: 2, unitLabor: 0 }]);
      },
      loadUniqueLuckinsTakeoffItems() {},
      addUniqueLuckinsTakeoffItem() {}
    };

    const logsFacadeStub = <any>{
      saveLog() {}
    };

    const takeoffServiceStub = <any>{
      getAllTakeoffRecordsByDrawingId: () => of([]),
      getAllTakeoffByDrawingId: () => of([])
    };

    const contentDataServiceStub = <any>{
      searchItemProvided: () => {},
      setSearchItemStatus: () => {},
      setItemEntryId: () => {},
      showGridSpinner: () => {},
      fittingId$: EMPTY,
      tsiItemCode$: EMPTY,
      searchItemStatus$: of(false),
      setIsSearchingStatus() {},
      setNoDataGridText: () => {},
      setJobItemStatus: () => {}
    };

    const mockSystems: FlatSystemsView[] = [
      {
        systemName: 'systemName',
        color: 'color',
        systemId: 'systemId',
        picklistId: 'picklistId',
        picklistName: 'picklistName',
        icon: 'icon',
        jobItem: false,
        id: 'mocksysId'
      },
      {
        systemName: 'systemName2',
        color: 'color2',
        systemId: 'systemId2',
        picklistId: 'picklistId2',
        picklistName: 'picklistName2',
        icon: 'icon2',
        jobItem: true,
        id: 'mocksysId2'
      }
    ];

    const picklistFacadeStub = <any>{
      customItem$: of(),
      allPicklistParts$: of([]),
      allPicklists$: of([]),
      takeoffPicklistId$: of({}),
      autoAssignedSize$: of('autoSize1'),
      isGettingPricing$: of({}),
      unloadPricing() {},
      loadPickListParts() {},
      selectTakeoffPicklist() {},
      resetSelectedPicklist() {},
      loadedFlatSystems$: of([]),
      allFlatSystems$: of(mockSystems),
      takeoffItemPricing$: of([]),
      addCustomSize() {},
      selectItemSize(val, idx) {},
      createNewBDItem(id) {},
      selectTakeoffItem(id) {},
      createNewJobItem(item) {},
      startGettingPricing() {},
      selectedItemSizeLoaded() {},
      resetSelectedSize() {},
      loadedPicklistParts$: of([]),
      selectedTakeoffItem$: of()
    };

    const ticksheetStateServiceStub: StateService = <any>{
      isUkLicense$: of(false),
      featureFlagData$: of(new FeatureToggleData()),
      isEUContent$: of(false),
      isCHLicense$: of(false),
      isCountLengthEnabled: of(false),
      isHideSystems$: EMPTY
    };

    const contentSearchServiceStub: ContentSearchService = <any>{
      events: {
        get createNewItem$() {
          return EMPTY;
        },
        get searchItemAdded$() {
          return EMPTY;
        }
      },
      addContentProvider() {},
      options: {
        actions: {
          addSearchItem: {},
          createNewItem: {}
        }
      }
    };

    const createCustomItemServiceStub = {};

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        FormsModule,
        DevextremeTestDoublesModule,
        TranslocoTestingModule,
        FeatureToggleModule,
        TranslocoLocaleModule.init()
      ],
      declarations: [
        TakeoffTicksheetComponent,
        MockComponent(DrawingSelectComponent),
        MockComponent(AddTakeoffComponent),
        MockComponent(SearchItemComponent),
        MockComponent(NgSelectComponent),
        MockComponent(TakeoffInstructComponent),
        MockComponent(DrawingScaleComponent),
        MockComponent(JobItemComponent),
        MockComponent(NewSizeComponent),
        MockDirective(BusyDirective),
        MockComponent(ContentSearchDialogComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: EstimatesFacade, useFactory: () => estimatesStub },
        { provide: PicklistsFacade, useFactory: () => picklistFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: TakeoffFacade, useFactory: () => takeoffFacadeStub },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: DrawingsConfig, useValue: {} },
        { provide: HotkeysService, useFactory: () => ({ add: () => {} }) },
        { provide: ContentDataService, useValue: contentDataServiceStub },
        { provide: TakeoffService, useValue: takeoffServiceStub },
        { provide: ContentDataFacade, useFactory: () => contentDataFacadeStub },
        { provide: StateService, useFactory: () => ticksheetStateServiceStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: CreateCustomItemService, useFactory: () => createCustomItemServiceStub },
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub }
      ]
    }).compileComponents();
  }));

  it('should check for valid record onCellPrepared', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };

    const spy = spyOn(component, 'onCellPrepared').and.callFake(() => {});
    const spyisValidRecord = spyOn(component, 'isValidRecord').and.callFake(() => true);
    const e = {
      data: { sizeId: '8x8x7', picklistId: '123', itemId: '123', systemId: '123', jobItem: false, isValid: false }
    };
    component.onCellPrepared(e);
    component.isValidRecord(e.data);
    expect(spy).toHaveBeenCalled();
    expect(spyisValidRecord).toHaveBeenCalled();
    expect(spyisValidRecord).toBeTruthy();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    component.activeAuditTrail = <any>mockAuditTrail;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should set isGridClicked true on click event on grid', () => {
    const event = new Event('click', { bubbles: true });
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    component.activeAuditTrail = <any>mockAuditTrail;
    fixture.detectChanges();
    const inputEl = fixture.debugElement.query(By.css('.card-body')).nativeElement;
    inputEl.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.isGridClicked).toBeTruthy();
  });

  it('should set isGridClicked false on click event outside of grid', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    component.isGridClicked = true;
    document.dispatchEvent(new MouseEvent('click'));
    expect(component.isGridClicked).toBe(false);
  });

  it('should set cancel pending edits on click event outside of grid', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    fixture.detectChanges();
    spyOn(component, 'cancelEdit');
    component.isGridClicked = false;
    component.activeCommand = null;
    component.isEditing = true;
    document.dispatchEvent(new MouseEvent('click'));
    expect(component.cancelEdit).toHaveBeenCalled();
  });

  it('should handle Cancel Custom Size', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    component.currentSizeOnEdit = { name: 'testSize', tag: true };
    const spySaveData = spyOn(component, 'saveData').and.callThrough();
    const spya = spyOn(component.loadingEvent, 'emit');
    component.tickSheetDataGrid = <any>{ instance: { saveEditData() {}, cellValue() {} } };
    component.onCancelCustomSize({});
    expect(spySaveData).toHaveBeenCalled();
    expect(spya).toHaveBeenCalled();
  });

  it('should lookup the fitting item to include the material name as part of the emitted data', done => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    component.activeAuditTrail = <any>mockAuditTrail;
    fixture.detectChanges();
    component.items = [
      <any>{ fittingEntryId: 1, materialName: 'Copper' },
      <any>{ fittingEntryId: 2, materialName: 'Steel' }
    ];
    component.activeDrawing = {};

    component.takeoffTicksheetDataEvent.subscribe(data => {
      expect(data.takeoff.materialName).toEqual('Copper');
      done();
    });

    component.saveRecord({ id: 'id', fittingEntryId: 1 });
  });

  it('should lookup the fitting item to include the item type as part of the emitted data', done => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    component.activeAuditTrail = <any>mockAuditTrail;
    fixture.detectChanges();
    component.items = [<any>{ fittingEntryId: 1, product: 'pipe' }, <any>{ fittingEntryId: 2, product: 'elbow' }];
    component.activeDrawing = {};

    component.takeoffTicksheetDataEvent.subscribe(data => {
      expect(data.takeoff.itemType).toEqual('elbow');
      done();
    });

    component.saveRecord({ id: 'id', fittingEntryId: 2 });
  });

  it('should lookup the manufacturer name to include the manufacturer as part of the emitted data', done => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    component.activeAuditTrail = <any>mockAuditTrail;
    fixture.detectChanges();
    component.items = [
      <any>{ fittingEntryId: 1, product: 'pipe', manufacturerName: 'manufacturer 1' },
      <any>{ fittingEntryId: 2, product: 'elbow', manufacturerName: 'manufacturer 2' }
    ];
    component.activeDrawing = {};

    component.takeoffTicksheetDataEvent.subscribe(data => {
      expect(data.takeoff.manufacturerName).toEqual('manufacturer 2');
      done();
    });

    component.saveRecord({ id: 'id', fittingEntryId: 2 });
  });

  it('should emit a drawing selected event on drawing selected', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    fixture.detectChanges();
    spyOn(component.drawingSelectedEvent, 'emit');
    component.onDrawingSelected(null);
    expect(component.drawingSelectedEvent.emit).toHaveBeenCalled();
  });

  it('should select all input with focusInAction', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    // Building out mock elements since the DevExtreme stuff is populated async
    const mockParentEl = document.createElement('div');
    const mockEl = document.createElement('input');
    mockEl.className = 'dx-texteditor-input';
    mockEl.value = 'testword';
    mockParentEl.appendChild(mockEl);

    component.onFocusInAction({ element: mockParentEl });

    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });

  it('should search for both product and item description', () => {
    const itemMock = {
      product: 'Pipe',
      itemName: 'This is actually an elbow'
    };
    const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
    subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };

    expect(subject.itemCustomSearch('pipe', itemMock)).toBeTruthy();
    expect(subject.itemCustomSearch('elbow', itemMock)).toBeTruthy();
    expect(subject.itemCustomSearch('zzzzz', itemMock)).toBeFalsy();
  });

  describe('isStartTakeoffAllowed$', () => {
    it('should emit false when in fullscreen takeoff without a scale set', () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = <any>of({ isDigitalDrawing: true });
      drawingsFacade.activeDrawingScale$ = of(undefined);
      drawingsFacade.isDigitalDrawing$ = of(true);

      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      subject.enableOST = false;
      subject.ngOnInit();

      const emissions = [];
      subject.isStartTakeoffAllowed$.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([false]);
    });

    it('should emit true when in graphical takeoff and the selected drawing is physical one and a scale has been selected', () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = <any>of({ isDigitalDrawing: true });
      drawingsFacade.activeDrawingScale$ = <any>of({});
      drawingsFacade.isDigitalDrawing$ = of(true);

      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      subject.ngOnInit();

      const emissions = [];
      subject.isStartTakeoffAllowed$.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([true]);
    });

    it('should emit false when in graphical takeoff and the selected drawing is physical one and a scale has NOT been selected', () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = <any>of({ isDigitalDrawing: true });
      drawingsFacade.activeDrawingScale$ = <any>of(undefined);
      drawingsFacade.isDigitalDrawing$ = of(true);

      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      subject.enableOST = true;
      subject.ngOnInit();

      const emissions = [];
      subject.isStartTakeoffAllowed$.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([false]);
    });
  });

  describe('Takeoff instructions', () => {
    it('should display takeoff instructions once takeoff has been loaded and it has been determined there are no pre-existing takeoff items', async () => {
      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.tickSheetDataGrid = <any>{
        instance: { height: 0, scrolling: undefined, columnOption: () => {} }
      };

      let takeoffInstructionsStub = testFixture.debugElement
        .queryAll(By.directive(TakeoffInstructComponent))
        .map(e => e.injector.get(TakeoffInstructComponent))[0];

      expect(takeoffInstructionsStub).toBeUndefined();

      testFixture.componentInstance.showTakeoffInstructions = true;
      testFixture.detectChanges();

      takeoffInstructionsStub = testFixture.debugElement
        .queryAll(By.directive(TakeoffInstructComponent))
        .map(e => e.injector.get(TakeoffInstructComponent))[0];

      expect(takeoffInstructionsStub).toBeDefined();
    });

    it('should NOT display takeoff instructions when takeoff already exists.', async () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);

      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.tickSheetDataGrid = <any>{
        instance: { height: 0, scrolling: undefined, columnOption: () => {} }
      };
      testFixture.detectChanges();
      await testFixture.whenStable();

      const takeoffInstructionsStub = testFixture.debugElement
        .queryAll(By.directive(TakeoffInstructComponent))
        .map(e => e.injector.get(TakeoffInstructComponent))[0];

      expect(takeoffInstructionsStub).toBeUndefined();
    });

    it('should NOT display takeoff instructions when a drawing scale has not been set.', async () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.activeDrawingScale$ = of(null);
      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.tickSheetDataGrid = <any>{
        instance: { height: 0, scrolling: undefined, columnOption: () => {} }
      };
      testFixture.detectChanges();
      await testFixture.whenStable();

      const takeoffInstructionsStub = testFixture.debugElement
        .queryAll(By.directive(TakeoffInstructComponent))
        .map(e => e.injector.get(TakeoffInstructComponent))[0];

      expect(takeoffInstructionsStub).toBeUndefined();
    });
  });

  it('should select a takeoff item when a custom item becomes available', async () => {
    const part: TakeoffPartView = <any>{
      fittingEntryId: 'abc'
    };

    const picklistFacade: PicklistsFacade = TestBed.get(PicklistsFacade);
    picklistFacade.customItem$ = of(part);

    const spy = spyOn(picklistFacade, 'selectTakeoffItem');

    const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
    testFixture.componentInstance.tickSheetDataGrid = <any>{
      instance: { height: 0, scrolling: undefined, columnOption: () => {} }
    };
    testFixture.detectChanges();
    await testFixture.whenStable();

    expect(spy).toHaveBeenCalled();
  });

  describe('Scale instructions', () => {
    it('should display scale instructions for physical drawings that have no scale in graphical takeoff', async () => {
      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.tickSheetDataGrid = <any>{
        instance: { height: 0, scrolling: undefined, columnOption: () => {} }
      };
      testFixture.componentInstance.showScaleInstructions = true;
      testFixture.detectChanges();

      const scaleInstructions = testFixture.debugElement
        .queryAll(By.directive(DrawingScaleComponent))
        .map(e => e.injector.get(DrawingScaleComponent))[0];

      expect(scaleInstructions).toBeDefined();
    });

    it('should NOT display scale instructions for physical drawings that have no scale in fullscreen takeoff', async () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<any>{ isDigitalDrawing: true });
      drawingsFacade.activeDrawingScale$ = of(undefined);

      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.tickSheetDataGrid = <any>{
        instance: { height: 0, scrolling: undefined, columnOption: () => {} }
      };
      testFixture.componentInstance.enableOST = false;
      testFixture.detectChanges();
      await testFixture.whenStable();

      const scaleInstructions = testFixture.debugElement
        .queryAll(By.directive(DrawingScaleComponent))
        .map(e => e.injector.get(DrawingScaleComponent))[0];

      expect(scaleInstructions).toBeUndefined();
    });

    it('should NOT display scale instructions for virtual drawings.', async () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<any>{ isDigitalDrawing: false });
      drawingsFacade.activeDrawingScale$ = of(undefined);

      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.tickSheetDataGrid = <any>{
        instance: { height: 0, scrolling: undefined, columnOption: () => {} }
      };
      testFixture.componentInstance.enableOST = true;
      testFixture.detectChanges();
      await testFixture.whenStable();

      const scaleInstructions = testFixture.debugElement
        .queryAll(By.directive(DrawingScaleComponent))
        .map(e => e.injector.get(DrawingScaleComponent))[0];

      expect(scaleInstructions).toBeUndefined();
    });

    it('should execute item size changed b', () => {
      class Stub {
        dummy(p1) {}
      }

      const ticksheetStateService: StateService = TestBed.get(StateService);
      ticksheetStateService.isEUContent$ = of(false);

      const mkc = new Stub();
      const mypy = spyOn(mkc, 'dummy');
      const pick = TestBed.get(PicklistsFacade);
      const spya = spyOn(pick, 'selectItemSize');
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      fixture.detectChanges();
      const spy = spyOn(component.loadingEvent, 'emit');

      const event = { tag: false, value: 10 };
      const ekp = { data: { quantity: 0, fittingEntryId: '123' }, row: { rowIndex: {} } };
      pick.selectedTakeoffItem$ = of(<any>{ fittingEntryId: '123', catalog: Catalog.BuildingData });

      component.itemSizeChanged(event, ekp, mkc.dummy);
      expect(spya).toHaveBeenCalled();
    });

    it('should execute item size changed without event.value', () => {
      class Stub {
        dummy() {}
      }

      const ticksheetStateService: StateService = TestBed.get(StateService);
      ticksheetStateService.isEUContent$ = of(false);

      const mkc = new Stub();
      spyOn(mkc, 'dummy');
      const pick = TestBed.get(PicklistsFacade);
      const selectItemSpy = spyOn(pick, 'selectItemSize');

      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      fixture.detectChanges();
      const spy = spyOn(component.loadingEvent, 'emit');

      const event = '4';
      const ekp = { row: { rowIndex: 3 }, data: { quantity: 0, isValid: false, fittingEntryId: '123' }, value: '1/2' };
      pick.selectedTakeoffItem$ = of(<any>{ fittingEntryId: '123', catalog: Catalog.BuildingData });

      component.itemSizeChanged(event, ekp, mkc.dummy);

      expect(ekp.data.isValid).toBeTruthy();
      expect(component.currentSizeOnEdit).toEqual(event);
      expect(component.currentRowIndexOnEdit).toEqual(ekp.row.rowIndex);
      expect(selectItemSpy).toHaveBeenCalled();
    });

    it('should execute item size changed with event.value', () => {
      class Stub {
        dummy(p1) {}
      }

      const ticksheetStateService: StateService = TestBed.get(StateService);
      ticksheetStateService.isEUContent$ = of(false);

      const mkc = new Stub();
      const mypy = spyOn(mkc, 'dummy');
      const pick = TestBed.get(PicklistsFacade);
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      fixture.detectChanges();
      const spy = spyOn(component.loadingEvent, 'emit');

      const event = { tag: 'a', value: '1/2' };
      const ekp = { row: { rowIndex: 3 }, data: { quantity: 0, fittingEntryId: '123' }, value: '1/2' };
      component.itemSizeChanged(event, ekp, mkc.dummy);
      expect(component.currentSizeOnEdit).toEqual('1/2');
      expect(component.currentRowIndexOnEdit).toEqual(3);
    });

    it('should create new size', () => {
      const pick = TestBed.get(PicklistsFacade);
      const spy = spyOn(pick, 'addCustomSize');
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      fixture.detectChanges();
      component.onCreateNewSize({}, true);
      expect(spy).toHaveBeenCalled();
    });

    it('should emit on scale change', () => {
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      fixture.detectChanges();
      const spy = spyOn(component.scaleChangedEvent, 'emit');
      component.onScaleChangedEvent({});
      expect(spy).toHaveBeenCalled();
    });

    it('should emit on scale calibrate', () => {
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      fixture.detectChanges();
      const spy = spyOn(component.calibrateScaleEvent, 'emit');
      component.onCalibrateScaleEvent({});
      expect(spy).toHaveBeenCalled();
    });

    it('should emit on cancel calibrate', () => {
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      fixture.detectChanges();
      const spy = spyOn(component.cancelCalibrateScaleEvent, 'emit');
      component.onCancelCalibrateScaleEvent();
      expect(spy).toHaveBeenCalled();
    });

    it('should emit on calibrate', () => {
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      fixture.detectChanges();
      const spy = spyOn(component.calibrateKnownLengthChangedEvent, 'emit');
      component.onCalibrateKnownLengthChangedEvent({});
      expect(spy).toHaveBeenCalled();
    });

    it('should set editing to true', async () => {
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      fixture.detectChanges();
      component.rowClicked({ component: { editRow() {} }, rowType: {} });
      expect(component.isGridClicked).toBe(true);
    });

    it('should NOT display scale instructions when in graphical takeoff and the ticksheet panel is collapsed', async () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(true);

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<any>{ isDigitalDrawing: true });
      drawingsFacade.activeDrawingScale$ = of(undefined);

      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.tickSheetDataGrid = <any>{
        instance: { height: 0, scrolling: undefined, columnOption: () => {} }
      };
      testFixture.componentInstance.enableOST = true;
      testFixture.detectChanges();

      const scaleInstructions = testFixture.debugElement
        .queryAll(By.directive(DrawingScaleComponent))
        .map(e => e.injector.get(DrawingScaleComponent))[0];

      expect(scaleInstructions).toBeUndefined();
    });
  });

  describe('isManageDrawingsAllowed$', () => {
    it('should enable the manage drawings option for the drawing selector when in fullscreen takeoff and no physical drawings exist', async () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(true);

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([<any>{ isDigitalDrawing: false }]);
      drawingsFacade.selectedDrawing$ = of();
      drawingsFacade.activeDrawingScale$ = of(undefined);

      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.tickSheetDataGrid = <any>{
        instance: { height: 0, scrolling: undefined, columnOption: () => {} }
      };
      testFixture.componentInstance.enableOST = false;
      testFixture.detectChanges();
      await testFixture.whenStable();

      const drawingSelect = testFixture.debugElement
        .query(By.directive(DrawingSelectComponent))
        .injector.get(DrawingSelectComponent);

      expect(drawingSelect.manageDrawings).toBeTruthy();
    });

    it('should disable the manage drawings options for the drawing selector when in fullscreen takeoff and physical drawings exist', async () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(true);

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([<any>{ isDigitalDrawing: true }]);
      drawingsFacade.selectedDrawing$ = of();
      drawingsFacade.activeDrawingScale$ = of(undefined);

      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.tickSheetDataGrid = <any>{
        instance: { height: 0, scrolling: undefined, columnOption: () => {} }
      };
      testFixture.componentInstance.enableOST = false;
      testFixture.detectChanges();
      await testFixture.whenStable();

      const drawingSelect = testFixture.debugElement
        .query(By.directive(DrawingSelectComponent))
        .injector.get(DrawingSelectComponent);

      expect(drawingSelect.manageDrawings).toBeFalsy();
    });

    //drawing select has been moved off this component during graphical takeoff
    // it('should disable the manage drawings options for the drawing selector when in graphical takeoff', async () => {
    //   const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
    //   takeoffFacade.isTicksheetCollapsed$ = of(true);
    //   // takeoffFacade.allTakeoff$ = of(<any>[]);

    //   const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    //   drawingsFacade.allDrawings$ = of([<any>{ isDigitalDrawing: false }]);
    //   drawingsFacade.selectedDrawing$ = of();
    //   drawingsFacade.activeDrawingScale$ = of(undefined);

    //   const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
    //   testFixture.componentInstance.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => { } } };
    //   testFixture.componentInstance.enableOST = true;
    //   testFixture.detectChanges();
    //   await testFixture.whenStable();

    //   const drawingSelect = testFixture.debugElement
    //     .query(By.directive(DrawingSelectComponent))
    //     .injector.get(DrawingSelectComponent);

    //   expect(drawingSelect.manageDrawings).toBeFalsy();
    // });
  });

  describe('showUploadDrawing$', () => {
    it('should emit true if the no drawing option has NO take off and the ticksheet is used in full screen mode', async () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(true);
      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.tickSheetDataGrid = <any>{
        instance: { height: 0, scrolling: undefined, columnOption: () => {} }
      };
      testFixture.componentInstance.enableOST = false; // full screen take off
      testFixture.detectChanges();
      await testFixture.whenStable();

      const emits: boolean[] = [];

      testFixture.componentInstance.showUploadDrawing$.subscribe(value => emits.push(value));

      expect(emits[0]).toBeTruthy();
    });

    it('should emit true if the no drawing option has take off and the ticksheet is used in OST mode', async () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(true);

      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.tickSheetDataGrid = <any>{
        instance: { height: 0, scrolling: undefined, columnOption: () => {} }
      };
      testFixture.componentInstance.enableOST = true;
      testFixture.detectChanges();
      await testFixture.whenStable();

      const emits: boolean[] = [];

      testFixture.componentInstance.showUploadDrawing$.subscribe(value => emits.push(value));

      expect(emits[0]).toBeTruthy();
    });

    it('should emit false if the no drawing option has take off and the ticksheet is used in full screen mode', async () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);

      spyOnProperty(takeoffFacade, 'auditTrail$').and.returnValue(hot('p', { p: [] }));

      takeoffFacade.isTicksheetCollapsed$ = of(true);
      // takeoffFacade.allTakeoff$ = of(<any>[{ groupId: 'estimate-id' }]);

      // const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      // drawingsFacade.selectedDrawing$ = of(<any>{});
      // drawingsFacade.activeDrawingScale$ = of(undefined);
      // drawingsFacade.allDrawings$ = of(<any>[]);

      // const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
      // estimatesFacade.selectedEstimates$ = of(<any>{ id: 'estimate-id' });

      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.tickSheetDataGrid = <any>{
        instance: { height: 0, scrolling: undefined, columnOption: () => {} }
      };
      testFixture.componentInstance.enableOST = false; // full screen take off
      testFixture.detectChanges();
      await testFixture.whenStable();

      // const emits: boolean[] = [];

      const expected$ = hot('d', { d: true });
      expect(testFixture.componentInstance.showUploadDrawing$).toBeObservable(expected$);

      // testFixture.componentInstance.showUploadDrawing$.subscribe((value) => emits.push(value));

      // expect(emits[0]).toBeFalsy();
    });

    it('should re-evaluate when takeoff changes', async () => {
      const takeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(true);

      spyOnProperty(takeoffFacade, 'auditTrail$').and.returnValue(hot('pk', { p: true, k: true }));

      // takeoffFacade.auditTrail$ = new BehaviorSubject(<any>[]);

      // const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      // drawingsFacade.selectedDrawing$ = of(<any>{ isDigitalDrawing: false });
      // drawingsFacade.activeDrawingScale$ = of(undefined);
      // drawingsFacade.allDrawings$ = of(<any>[]);

      // const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
      // estimatesFacade.selectedEstimates$ = of(<any>{ id: 'estimate-id' });

      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.tickSheetDataGrid = <any>{
        instance: { height: 0, scrolling: undefined, columnOption: () => {} }
      };
      testFixture.componentInstance.enableOST = false; // full screen take off
      testFixture.detectChanges();
      await testFixture.whenStable();

      const expected$ = hot('dd', { d: true });
      expect(testFixture.componentInstance.showUploadDrawing$).toBeObservable(expected$);

      // const emits: boolean[] = [];
      // testFixture.componentInstance.showUploadDrawing$.subscribe((value) => emits.push(value));
      // expect(emits[0]).toBeTruthy();

      // takeoffFacade.allTakeoff$.next([{}]);

      // expect(emits[1]).toBeFalsy();
      // expect(emits.length).toBe(2)
    });
  });

  it('should call selectedItemSizeLoaded when there is a luckinsItemPrice$ returned from Luckins', () => {
    const ticksheetStateService: StateService = TestBed.get(StateService);
    ticksheetStateService.isEUContent$ = of(true);

    const facade: ContentDataFacade = TestBed.get(ContentDataFacade);
    spyOnProperty(facade, 'luckinsItemPrice$').and.returnValue(
      of(<any>{
        price: {
          tsiItemCode: '1234',
          price: '10.5',
          labor: '1.2',
          itemSize: '29mm'
        }
      })
    );

    const picklistFacade: PicklistsFacade = TestBed.get(PicklistsFacade);
    const spySelectItem = spyOn(picklistFacade, 'selectedItemSizeLoaded');

    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    fixture.componentInstance.tickSheetDataGrid = <any>{
      instance: { height: 0, scrolling: undefined, columnOption: () => {} }
    };

    fixture.detectChanges();

    expect(spySelectItem).toHaveBeenCalledTimes(1);
  });

  it('should call picklistFacade.selectItemSize on addNewTakeoffSizeChanged', () => {
    const picklistsFacade = TestBed.get(PicklistsFacade);
    const spyOnSelectItemSize = spyOn(picklistsFacade, 'selectItemSize');
    picklistsFacade.selectedTakeoffItem$ = of(<any>{ fittingEntryId: '123', catalog: Catalog.BuildingData });

    const ticksheetStateService: StateService = TestBed.get(StateService);
    ticksheetStateService.isEUContent$ = of(false);

    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    fixture.detectChanges();

    const event = { tag: false, value: 10 };
    component.addNewTakeoffSizeChanged(event);

    expect(spyOnSelectItemSize).toHaveBeenCalledWith(event.value, 0);
  });

  it('should not call fetchPriceForLuckinsItems on addNewTakeoffItemChanged when is UK/CH license and catalog is "Custom"', () => {
    const picklistsFacade = TestBed.get(PicklistsFacade);
    picklistsFacade.autoAssignedSize$ = of('29mm');
    picklistsFacade.selectedTakeoffItem$ = of(<any>{ fittingEntryId: '123' });

    const contentDataFacade = TestBed.get(ContentDataFacade);
    spyOnProperty(contentDataFacade, 'luckinsItemPrice$').and.returnValue(of(null));
    const spyOnFetchPrice = spyOn(contentDataFacade, 'fetchPriceForLuckinsItems');

    const ticksheetStateService: StateService = TestBed.get(StateService);
    ticksheetStateService.isEUContent$ = of(true);

    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    fixture.detectChanges();

    const event = { fittingEntryId: '123', type: <any>{}, name: '', catalog: Catalog.Custom };
    component.addNewTakeoffItemChanged(event);

    expect(spyOnFetchPrice).toHaveBeenCalledTimes(0);
  });

  it('should call fetchPriceForLuckinsItems on addNewTakeoffItemChanged when is UK/CH license', () => {
    const picklistsFacade = TestBed.get(PicklistsFacade);
    picklistsFacade.autoAssignedSize$ = of('29mm');
    picklistsFacade.selectedTakeoffItem$ = of(<any>{ fittingEntryId: '1235', catalog: Catalog.Luckins });

    const contentDataFacade = TestBed.get(ContentDataFacade);
    spyOnProperty(contentDataFacade, 'luckinsItemPrice$').and.returnValue(
      of(<any>{
        price: {
          tsiItemCode: '1234',
          price: '10.5',
          labor: '1.2',
          itemSize: '29mm'
        }
      })
    );
    const spyOnFetchPrice = spyOn(contentDataFacade, 'fetchPriceForLuckinsItems');

    const ticksheetStateService: StateService = TestBed.get(StateService);
    ticksheetStateService.isEUContent$ = of(true);

    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    fixture.detectChanges();

    const event = { fittingEntryId: '1235', type: <any>{}, name: '', catalog: Catalog.Luckins };
    component.addNewTakeoffItemChanged(event);

    expect(spyOnFetchPrice).toHaveBeenCalledTimes(1);
  });

  it('should not call fetchPriceForLuckinsItems when is UK/CH license and is an existing item', () => {
    const picklistsFacade = TestBed.get(PicklistsFacade);
    picklistsFacade.selectedTakeoffItem$ = of(<any>{ fittingEntryId: '123', catalog: Catalog.Luckins });

    const takeoffFacade = TestBed.get(TakeoffFacade);
    spyOnProperty(takeoffFacade, 'uniqueLuckinsTakeoffItems$').and.returnValue(
      of(<any>[{ fittingEntryId: '123', unitPrice: 2, unitLabor: 0 }])
    );

    const ticksheetStateService: StateService = TestBed.get(StateService);
    ticksheetStateService.isEUContent$ = of(true);

    const contentDataFacadeStub = TestBed.get(ContentDataFacade);
    const spyOnFetchPrice = spyOn(contentDataFacadeStub, 'fetchPriceForLuckinsItems');

    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    fixture.detectChanges();

    const event = { fittingEntryId: '123', type: <any>{}, name: '', catalog: Catalog.Luckins };
    component.addNewTakeoffItemChanged(event);

    expect(spyOnFetchPrice).not.toHaveBeenCalled();
  });

  it('should call fetchPriceForLuckinsItems when is UK/CH license and uniqueLuckinsTakeoffItems$ is null', () => {
    const picklistsFacade = TestBed.get(PicklistsFacade);
    picklistsFacade.selectedTakeoffItem$ = of(<any>{ fittingEntryId: '123', catalog: Catalog.Luckins });

    const ticksheetStateService: StateService = TestBed.get(StateService);
    ticksheetStateService.isEUContent$ = of(true);

    const contentDataFacadeStub = TestBed.get(ContentDataFacade);
    const spyOnFetchPrice = spyOn(contentDataFacadeStub, 'fetchPriceForLuckinsItems');

    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    fixture.detectChanges();

    const takeoffFacade = TestBed.get(TakeoffFacade);
    spyOnProperty(takeoffFacade, 'uniqueLuckinsTakeoffItems$').and.returnValue(of([]));

    const event = { fittingEntryId: '123', type: <any>{}, name: '', catalog: Catalog.Luckins };
    component.addNewTakeoffItemChanged(event);

    expect(spyOnFetchPrice).toHaveBeenCalledTimes(1);
  });

  it('should call picklistFacade.selectItemSize on addNewTakeoffItemChanged when is US license and catalog is "Custom"', () => {
    const picklistsFacade = TestBed.get(PicklistsFacade);
    const spyOnSelectItemSize = spyOn(picklistsFacade, 'selectItemSize');
    const sizeId = '1/2';
    picklistsFacade.autoAssignedSize$ = of(sizeId);
    picklistsFacade.selectedTakeoffItem$ = of(<any>{ fittingEntryId: '123' });

    const ticksheetStateService: StateService = TestBed.get(StateService);
    ticksheetStateService.isEUContent$ = of(false);

    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    fixture.detectChanges();

    const event = { fittingEntryId: '123', type: <any>{}, name: '', catalog: Catalog.Custom };
    component.addNewTakeoffItemChanged(event);

    expect(spyOnSelectItemSize).toHaveBeenCalledWith(sizeId, 0);
  });

  it('should update autoAssigmentSize with value from fitting when is US license, catalog is "Custom" and fitting size array has only 1 item', () => {
    const sizeId = '1/2';
    const picklistsFacade = TestBed.get(PicklistsFacade);
    const spyOnSelectItemSize = spyOn(picklistsFacade, 'selectItemSize');
    picklistsFacade.allPicklistParts$ = of([<any>{ fittingEntryId: '123', materialName: 'Copper', sizes: [sizeId] }]);

    const ticksheetStateService: StateService = TestBed.get(StateService);
    ticksheetStateService.isEUContent$ = of(false);

    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    fixture.detectChanges();

    const event = { fittingEntryId: '123', type: <any>{}, name: '', catalog: Catalog.Custom };
    component.addNewTakeoffItemChanged(event);

    expect(component.autoAssignedSize).toEqual(sizeId);
    expect(spyOnSelectItemSize).toHaveBeenCalledWith(sizeId, 0);
  });

  it('should return formatted number when formatTotalValue is called', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const spy = spyOn((component as any).translocoDecimalPipe, 'transform').and.callThrough();

    const result = component.formatTotalValue(3, 3, 2);

    expect(spy).toHaveBeenCalled();
    expect(result).toEqual('9.00');
  });

  it('should return empty string when formatTotalValue is called with an undefined parameter', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const spy = spyOn((component as any).translocoDecimalPipe, 'transform').and.callThrough();

    const result = component.formatTotalValue(undefined, 0, 2);

    expect(spy).toHaveBeenCalled();
    expect(result).toEqual('');
  });

  describe('add new takeoff event handlers', () => {
    it('startNewTakeoff should start a new run with no options and reset the picklist if there is no activeAuditTrail', () => {
      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      subject.enableOST = true;
      subject.activeDrawing = { id: 'myDrawing', name: 'myDrawingName', estimateId: 'estimateId' };

      const spyStartRun = spyOn(subject.takeoffFacade, 'startRun').and.callFake(function() {
        expect(arguments[2]).not.toEqual(null);
      });

      const spyResetPicklist = spyOn(subject.picklistFacade, 'resetSelectedPicklist');

      subject.ngOnInit();
      subject.startNewTakeoff();
      expect(spyStartRun).toHaveBeenCalled();
      expect(spyResetPicklist).toHaveBeenCalled();
    });

    it('startNewTakeoff should start a new run with options and select the picklist if there is an activeAuditTrail', () => {
      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      subject.enableOST = true;
      subject.activeDrawing = { id: 'myDrawing', name: 'myDrawingName', estimateId: 'estimateId' };
      subject.activeAuditTrail = mockAuditTrail;

      const spyStartRun = spyOn(subject.takeoffFacade, 'startRun').and.callFake(function() {
        expect(arguments[2]).not.toEqual(null);
      });

      const spySelectPicklist = spyOn(subject.picklistFacade, 'selectTakeoffPicklist');

      subject.ngOnInit();
      subject.startNewTakeoff();
      expect(spyStartRun).toHaveBeenCalled();
      expect(spySelectPicklist).toHaveBeenCalled();
    });

    it('startNewTakeoff should start a new run with options and set an EMPTY Guid to picklistId if isHideSystems is true', () => {
      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      const stateServiceStub: StateService = TestBed.get(StateService);
      stateServiceStub.isHideSystems$ = of(true);
      subject.enableOST = true;
      subject.activeDrawing = { id: 'myDrawing', name: 'myDrawingName', estimateId: 'estimateId' };

      const spyStartRun = spyOn(subject.takeoffFacade, 'startRun').and.callFake(function() {
        expect(arguments[2]).not.toEqual(null);
      });

      const spyResetPicklist = spyOn(subject.picklistFacade, 'resetSelectedPicklist');

      subject.ngOnInit();
      subject.startNewTakeoff();
      expect(spyStartRun).toHaveBeenCalled();
      expect(spyResetPicklist).toHaveBeenCalled();
    });

    it('should update the newTakeoff object if the addNewTakeoffSystemChanged is changed to a valid value', () => {
      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      subject.enableOST = true;
      subject.activeAuditTrail = mockAuditTrail;
      subject.ngOnInit();

      const spyUpdateRun = spyOn(subject.takeoffFacade, 'updateRun').and.callFake(function() {
        expect(arguments[0]).not.toEqual(null);
        expect(arguments[0].systemId).toBe('systemId2');
        expect(arguments[0].systemName).toBe('systemName2');
        expect(arguments[0].systemColor).toBe('color2');
        expect(arguments[0].picklistId).toBe('picklistId2');
        expect(arguments[0].picklistName).toBe('picklistName2');
        expect(arguments[0].jobItem).toBe(true);
      });

      subject.addNewTakeoffSystemChanged('picklistId2|systemId2');
      expect(spyUpdateRun).toHaveBeenCalled();
    });

    it('should update the newTakeoff object and reset quantity if addNewTakeoffItemChanged is executed with a valid value', () => {
      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      const picklistsFacade = TestBed.get(PicklistsFacade);
      subject.enableOST = true;
      picklistsFacade.autoAssignedSize$ = of('29mm');
      subject.autoAssignedSize = '29mm';
      subject.ngOnInit();
      const spyUpdateRun = spyOn(subject.takeoffFacade, 'updateRun').and.callFake(function() {
        expect(arguments[0]).not.toEqual(null);
        expect(arguments[0].type).toBe('length');
        expect(arguments[0].fittingEntryId).toBe('fittingEntryId');
        expect(arguments[0].customItem).toBe(false);
        expect(arguments[0].sizeId).toBe('29mm');
        expect(arguments[0].quantity).toBe(0);
      });

      subject.addNewTakeoffItemChanged({ fittingEntryId: 'fittingEntryId', type: 'length' });
      expect(spyUpdateRun).toHaveBeenCalled();
    });

    // it('should call createCustomItem and not update the newTakeoff object if addNewTakeoffItemChanged is executed with a create custom item request', () => {
    //   const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
    //   subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => { } } };
    //   subject.enableOST = true;
    //   subject.selectedPicklistId = 'picklistId';
    //   subject.ngOnInit();
    //   const spyCreateCustomItem = spyOn(subject, 'createCustomItem');

    //   subject.addNewTakeoffItemChanged({ name: 'customItem' });
    //   expect(spyCreateCustomItem).toHaveBeenCalled();
    // });

    it('should update the newTakeoff if addNewTakeoffSizeChanged is executed', () => {
      const picklistsFacade = TestBed.get(PicklistsFacade);
      picklistsFacade.selectedTakeoffItem$ = of(<any>{});

      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      subject.enableOST = true;
      subject.ngOnInit();
      const spyUpdateRun = spyOn(subject.takeoffFacade, 'updateRun').and.callFake(function() {
        expect(arguments[0].sizeId).toBe('1/2');
      });

      subject.addNewTakeoffSizeChanged({ value: '1/2' });
      expect(spyUpdateRun).toHaveBeenCalled();
    });

    it('should update the newTakeoff if addNewTakeoffQuantityChanged is executed', () => {
      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      subject.enableOST = true;
      subject.ngOnInit();
      const spyUpdateRun = spyOn(subject.takeoffFacade, 'updateRun').and.callFake(function() {
        expect(arguments[0].quantity).toBe(99);
        expect(arguments[0].userQuantityEdit).toBe(true);
      });

      subject.addNewTakeoffQuantityChanged(99);
      expect(spyUpdateRun).toHaveBeenCalled();
    });

    it('should cancel takeoff if cancelNewTakeoff is executed', () => {
      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      subject.enableOST = true;
      subject.ngOnInit();
      const spyCancelRun = spyOn(subject.takeoffFacade, 'runCancelled');

      subject.cancelNewTakeoff();
      expect(spyCancelRun).toHaveBeenCalled();
    });

    //per HON-3037 size reset on end run was breaking auto size detection for next run
    it('should end takeoff and reset selectd size if endNewTakeoff is executed', () => {
      const ticksheetStateService: StateService = TestBed.get(StateService);
      ticksheetStateService.isEUContent$ = of(false);

      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      subject.enableOST = true;
      subject.activeDrawing = { id: 'mockymockmock' };
      subject.ngOnInit();

      const spyEndRun = spyOn(subject.takeoffFacade, 'endNewRun');
      const spyResetSize = spyOn(subject.picklistFacade, 'resetSelectedSize');

      subject.endNewTakeoff({ drawingId: '' });
      expect(spyResetSize).not.toHaveBeenCalled();
      expect(spyEndRun).toHaveBeenCalled();
    });

    it('should end takeoff and call reset selectd size if endNewTakeoff is executed and is UK/CH license', () => {
      const ticksheetStateService: StateService = TestBed.get(StateService);
      ticksheetStateService.isEUContent$ = of(true);

      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      subject.enableOST = true;
      subject.activeDrawing = { id: 'drawing_1' };
      subject.ngOnInit();

      const spyEndRun = spyOn(subject.takeoffFacade, 'endNewRun');
      const spyResetSize = spyOn(subject.picklistFacade, 'resetSelectedSize');

      subject.endNewTakeoff({ drawingId: '' });
      expect(spyResetSize).toHaveBeenCalled();
      expect(spyEndRun).toHaveBeenCalled();
    });
  });

  it('should call contentDataFacade.unloadPricing on ngOnDestroy when there is a UK/CH license', () => {
    const contentDataFacadeStub = TestBed.get(ContentDataFacade);
    const spyOnUnloadPricing = spyOn(contentDataFacadeStub, 'unloadPricing');

    const ticksheetStateService: StateService = TestBed.get(StateService);
    ticksheetStateService.isEUContent$ = of(true);

    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(spyOnUnloadPricing).toHaveBeenCalled();
  });

  it('deleteSelectedRow should call deleteRow with the current editIndex data', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{
      instance: {
        height: 0,
        scrolling: undefined,
        columnOption: () => {},
        getVisibleRows() {
          return [{}];
        },
        rowIndex: 0
      }
    };
    fixture.detectChanges();

    const spy = spyOn(component, 'deleteRow');
    component.editIndex = 0;

    component.deleteSelectedRow();

    expect(component.deleteRow).toHaveBeenCalled();
  });

  it('mouseUp should fire if there is a mouseup event', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };

    const debugEl = fixture.nativeElement.querySelector('.grid-scroll-helper');
    const event = new Event('mouseup', { bubbles: true });

    component.isEditing = false;
    const spy = spyOn(component, 'mouseUp');

    debugEl.dispatchEvent(event);

    expect(component.mouseUp).toHaveBeenCalled();
  });

  it('mouseUp should call saveData if a row not currently being edited is clicked', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };

    component.isEditing = true;
    component.editIndex = 0;
    const mockDiv = document.createElement('div');
    mockDiv.setAttribute('aria-rowindex', '4');
    const mockEvent = {
      target: {
        closest: function(str) {
          if (str === '.dx-data-row') {
            return mockDiv;
          }
        }
      }
    };

    const spy = spyOn(component, 'saveData');

    component.mouseUp(mockEvent);

    expect(component.saveData).toHaveBeenCalled();
  });

  it('mouseUp should call saveData if clicked div is not a row or dropdown (or delete button)', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };

    component.isEditing = true;
    component.editIndex = 0;
    const mockDiv = document.createElement('div');
    mockDiv.setAttribute('aria-rowindex', '4');
    const mockEvent = {
      target: {
        closest: function(str) {
          return null;
        }
      }
    };

    const spy = spyOn(component, 'saveData');

    component.mouseUp(mockEvent);

    expect(component.saveData).toHaveBeenCalled();
  });

  it('mouseUp should not call saveData if clicked div is the delete button', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };

    component.isEditing = true;
    component.editIndex = 0;
    const mockDiv = document.createElement('div');
    mockDiv.setAttribute('aria-rowindex', '4');
    const mockEvent = {
      target: {
        closest: function(str) {
          return null;
        },
        id: 'delete-selected-row'
      }
    };

    const spy = spyOn(component, 'saveData');

    component.mouseUp(mockEvent);

    expect(component.saveData).not.toHaveBeenCalled();
  });

  it('mouseUp should not call saveData if clicked div is in the current row', () => {
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };

    component.isEditing = true;
    component.editIndex = 3;
    const mockDiv = document.createElement('div');
    mockDiv.setAttribute('aria-rowindex', '4');
    const mockEvent = {
      target: {
        closest: function(str) {
          if (str === '.dx-data-row') {
            return mockDiv;
          }
        }
      }
    };

    const spy = spyOn(component, 'saveData');

    expect(component.saveData).not.toHaveBeenCalled();
  });

  it('should call takeoffFacade.updateRun on addNewTakeoffItemChanged with specified options', () => {
    const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
    subject.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };

    const picklistsFacade = TestBed.get(PicklistsFacade);
    picklistsFacade.autoAssignedSize$ = of('29mm');

    const ticksheetStateService: StateService = TestBed.get(StateService);
    ticksheetStateService.isEUContent$ = of(true);
    ticksheetStateService.isHideSystems$ = of(true);

    subject.ngOnInit();

    const spyUpdateRun = spyOn(subject.takeoffFacade, 'updateRun');

    const event = { fittingEntryId: '123', type: '123', name: '', catalog: Catalog.Custom };
    const options: AuditTrailRecord = {
      catalog: null,
      type: '123',
      fittingEntryId: '123',
      quantity: 0,
      customItem: true,
      materialName: null,
      itemType: null,
      manufacturerName: null,
      sizeId: '29mm',
      itemId: '123',
      pricePerUnit: null,
      laborUnits: LaborUnits.TrimbleLabor,
      catalogueNumber: null
    };

    subject.addNewTakeoffItemChanged(event);

    expect(spyUpdateRun).toHaveBeenCalledWith(options, null, true, true);
  });

  it('onSearchChanged() should call searchByText()', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const fakeEvent = { value: null };
    component.tickSheetDataGrid = {
      instance: {
        searchByText({}) {}
      }
    };
    const searchSpy = spyOn(component.tickSheetDataGrid.instance, 'searchByText').and.callFake(() => {});

    // Act
    component.onSearchChanged(fakeEvent);

    // Assert
    expect(searchSpy).toHaveBeenCalled();
  });

  describe('canEdit()', () => {
    it('should return false with unique pendingRunId', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      const fakeEvent = {
        key: 3,
        component: {
          getRowIndexByKey(val) {
            return val;
          }
        }
      };
      component.pendingRunId = 4;

      // Act
      const result = component.canEdit(fakeEvent);
      fixture.detectChanges();

      // Assert
      expect(result).toBeFalsy();
    });

    it('should return false with unique editIndex', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      const fakeEvent = {
        key: 3,
        component: {
          getRowIndexByKey(val) {
            return val;
          }
        }
      };
      component.editIndex = 4;

      // Act
      const result = component.canEdit(fakeEvent);
      fixture.detectChanges();

      // Assert
      expect(result).toBeFalsy();
    });

    it('should return true with non-unique editIndex and pendingRunId', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      const fakeEvent = {
        key: 3,
        component: {
          getRowIndexByKey(val) {
            return val;
          }
        }
      };
      component.pendingRunId = 3;
      component.editIndex = 3;

      // Act
      const result = component.canEdit(fakeEvent);
      fixture.detectChanges();

      // Assert
      expect(result).toBeTruthy();
    });
  });

  describe('onEditingStart()', () => {
    it('should emit false if canEdit() is false', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      const fakeEvent = {
        cancel: false,
        isEditing: true
      };
      component.pendingRunId = 2;
      component.editIndex = 2;
      const editSpy = spyOn(component, 'canEdit').and.returnValue(false);
      const emitSpy = spyOn(component.currentlyEditingTicksheet, 'emit');

      // Act
      component.onEditingStart(fakeEvent);
      fixture.detectChanges();

      // Assert
      expect(editSpy).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalledWith(false);
      expect(fakeEvent.cancel).toBeTruthy();
      expect(fakeEvent.isEditing).toBeFalsy();
    });

    it('should emit true if canEdit() is true', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      const fakeEvent = {
        data: { picklistId: 'aaa' }
      };
      component.selectedPicklistId = 'bbb';
      component.pendingRunId = 2;
      component.editIndex = 2;
      const editSpy = spyOn(component, 'canEdit').and.returnValue(true);
      const emitSpy = spyOn(component.currentlyEditingTicksheet, 'emit');

      // Act
      component.onEditingStart(fakeEvent);
      fixture.detectChanges();

      // Assert
      expect(editSpy).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalledWith(true);
      expect(component.currentTarget).not.toBeNull();
    });
  });

  it('setDrawMode() should focus', fakeAsync(() => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{
      instance: { height: 0, scrolling: undefined, columnOption: () => {}, focus() {}, getCellElement() {} }
    };
    const focusSpy1 = spyOn(component.tickSheetDataGrid.instance, 'focus');
    component.tbQuantity = { instance: { focus() {} } };
    const focusSpy2 = spyOn(component.tbQuantity.instance, 'focus');

    // Act
    component.setDrawMode(false);
    flush(); // let timeout focus run
    fixture.detectChanges();

    // Assert
    expect(focusSpy1).toHaveBeenCalled();
    expect(focusSpy2).toHaveBeenCalled();
  }));

  it('addItem() should emit true and focus', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.activeAuditTrail = [{}, {}];
    component.tickSheetDataGrid = <any>{
      instance: {
        height: 0,
        scrolling: undefined,
        columnOption: () => {},
        focus() {},
        getCellElement() {},
        addRow() {}
      }
    };
    component.editIndex = -1;
    const fakeEvent = { stopPropagation() {} };
    const addSpy = spyOn(component.tickSheetDataGrid.instance, 'addRow');
    const focusSpy = spyOn(component.tickSheetDataGrid.instance, 'focus');
    const eventSpy = spyOn(fakeEvent, 'stopPropagation');
    const emitSpy = spyOn(component.currentlyEditingTicksheet, 'emit');

    // Act
    component.addItem(fakeEvent);
    fixture.detectChanges();

    // Assert
    expect(addSpy).toHaveBeenCalled();
    expect(eventSpy).toHaveBeenCalled();
    expect(focusSpy).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith(true);
    expect(component.editIndex).toEqual(0);
  });

  it('startRun() should set isAddition and saveData() and emit to canvas', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    fixture.componentInstance.tickSheetDataGrid = <any>{
      instance: { height: 0, scrolling: undefined, columnOption: () => {} }
    };
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = {
      instance: {
        height: 0,
        scrolling: undefined,
        columnOption: () => {},
        getController(s: string) {
          return {
            validate(b: boolean) {
              return true;
            }
          };
        }
      }
    };
    component.appendExistingTakeoff = true;
    const mockData = {
      data: {
        isValid: false,
        isAddition: false,
        quantity: 1
      }
    };
    const controllerSpy = spyOn(component.tickSheetDataGrid.instance, 'getController').and.callThrough();
    const saveSpy = spyOn(component, 'saveData').and.callFake(() => {});
    const emitSpy = spyOn(component.takeoffTicksheetCanvasEvent, 'emit');

    // Act
    component.startRun(mockData);
    fixture.detectChanges();

    // Assert
    expect(controllerSpy).toHaveBeenCalled();
    expect(saveSpy).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalled();
    expect(mockData.data.isValid).toBeTruthy();
    expect(mockData.data.isAddition).toBeTruthy();
  });

  it('onCellPrepared() should set isValid', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const fakeEvent = {
      data: { isValid: false }
    };
    const validSpy = spyOn(component, 'isValidRecord').and.returnValue(true);

    // Act
    component.onCellPrepared(fakeEvent);
    fixture.detectChanges();

    // Assert
    expect(validSpy).toHaveBeenCalled();
    expect(fakeEvent.data.isValid).toBeTruthy();
  });

  it('onKeyDown() should call cancelEdit()', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const fakeEvent = {
      event: { key: 'Escape' }
    };
    const cancelSpy = spyOn(component, 'cancelEdit').and.callFake(() => {});

    // Act
    component.onKeyDown(fakeEvent);
    fixture.detectChanges();

    // Assert
    expect(cancelSpy).toHaveBeenCalled();
  });

  it('endRun() should validate, save, and emit', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    fixture.componentInstance.tickSheetDataGrid = <any>{
      instance: { height: 0, scrolling: undefined, columnOption: () => {} }
    };
    const component = fixture.componentInstance;
    component.isEditing = true;
    component.tickSheetDataGrid = {
      instance: {
        height: 0,
        scrolling: undefined,
        columnOption: () => {},
        getController(s: string) {
          return {
            validate(b: boolean) {
              return true;
            }
          };
        },
        saveEditData() {}
      }
    };
    component.activeRun = [];
    const controllerSpy = spyOn(component.tickSheetDataGrid.instance, 'getController').and.callThrough();
    const rowValidSpy = spyOn(component, 'checkRowIsValid').and.returnValue(true);
    const saveSpy = spyOn(component, 'saveData').and.callFake(() => {});
    const canvasEmitSpy = spyOn(component.takeoffTicksheetCanvasEvent, 'emit');
    const editEmitSpy = spyOn(component.currentlyEditingTicksheet, 'emit');

    // Act
    component.endRun();
    fixture.detectChanges();

    // Assert
    expect(controllerSpy).toHaveBeenCalled();
    expect(rowValidSpy).toHaveBeenCalled();
    expect(saveSpy).toHaveBeenCalled();
    expect(canvasEmitSpy).toHaveBeenCalled();
    expect(editEmitSpy).toHaveBeenCalled();
    expect(component.isEditing).toBeFalsy();
  });

  it('endRunSkipSave() should emit to canvas', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    fixture.componentInstance.tickSheetDataGrid = <any>{
      instance: { height: 0, scrolling: undefined, columnOption: () => {} }
    };
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = {
      instance: {
        height: 0,
        scrolling: undefined,
        columnOption: () => {},
        getController(s: string) {
          return {
            validate(b: boolean) {
              return true;
            }
          };
        }
      }
    };
    const controllerSpy = spyOn(component.tickSheetDataGrid.instance, 'getController').and.callThrough();
    const emitSpy = spyOn(component.takeoffTicksheetCanvasEvent, 'emit');

    // Act
    component.endRunSkipSave();
    fixture.detectChanges();

    // Assert
    expect(controllerSpy).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalled();
  });

  it('cancelRun() should emit to canvas', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const emitSpy = spyOn(component.takeoffTicksheetCanvasEvent, 'emit');

    // Act
    component.cancelRun();
    fixture.detectChanges();

    // Assert
    expect(emitSpy).toHaveBeenCalled();
  });

  describe('checkRowIsValid()', () => {
    it('should return true if row is valid', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      const rows = [{ data: { quantity: undefined } }, { data: { quantity: 2 } }];
      component.tickSheetDataGrid = {
        instance: {
          height: 0,
          scrolling: undefined,
          columnOption: () => {},
          getVisibleRows() {
            return rows;
          }
        }
      };
      const rowIndex = 1;
      const rowSpy = spyOn(component.tickSheetDataGrid.instance, 'getVisibleRows').and.callThrough();

      // Act
      const result = component.checkRowIsValid(rowIndex);
      fixture.detectChanges();

      // Assert
      expect(result).toBeTruthy();
      expect(rowSpy).toHaveBeenCalled();
    });

    it('should return false if row has no quantity', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      const rows = [{ data: { quantity: undefined } }, { data: { quantity: undefined } }];
      component.tickSheetDataGrid = {
        height: 0,
        scrolling: undefined,
        columnOption: () => {},
        instance: { getVisibleRows: () => rows }
      };
      const rowIndex = 1;
      const rowSpy = spyOn(component.tickSheetDataGrid.instance, 'getVisibleRows').and.callThrough();

      // Act
      const result = component.checkRowIsValid(rowIndex);
      fixture.detectChanges();

      // Assert
      expect(result).toBeFalsy();
      expect(rowSpy).toHaveBeenCalled();
    });
  });

  it('saveData() should emit and set values', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.isEditing = true;
    component.editIndex = 42;
    component.tickSheetDataGrid = {
      instance: { height: 0, scrolling: undefined, columnOption: () => {}, saveEditData() {} }
    };
    const saveEditSpy = spyOn(component.tickSheetDataGrid.instance, 'saveEditData').and.callFake(() => {});
    const emitSpy = spyOn(component.currentlyEditingTicksheet, 'emit');

    // Act
    component.saveData();
    fixture.detectChanges();

    // Assert
    expect(saveEditSpy).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith(false);
    expect(component.isEditing).toBeFalsy();
    expect(component.editIndex).toEqual(-1);
  });

  it('deleteRow() should call instance.deleteRow() and emit', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.isEditing = true;
    component.editIndex = 42;
    component.runPending = false;
    component.pendingRunId = '';
    component.activeDrawing = { id: '' };
    const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
    const facadeSpy = spyOn(takeoffFacade, 'deleteTakeoff');
    const mockData = {
      data: { id: 'abc123', takeoffId: 'xyz' },
      row: { rowIndex: 1 }
    };
    component.tickSheetDataGrid = {
      instance: { height: 0, scrolling: undefined, columnOption: () => {}, deleteRow() {} }
    };
    const deleteRowSpy = spyOn(component.tickSheetDataGrid.instance, 'deleteRow');
    const editEmitSpy = spyOn(component.currentlyEditingTicksheet, 'emit');

    // Act
    component.deleteRow(null, mockData);
    fixture.detectChanges();

    // Assert
    expect(deleteRowSpy).toHaveBeenCalled();
    expect(editEmitSpy).toHaveBeenCalledWith(false);
    expect(facadeSpy).toHaveBeenCalled();
    expect(component.isEditing).toBeFalsy();
    expect(component.editIndex).toEqual(-1);
  });

  it('deleteSelectedRow() should call deleteRow()', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    const rows = [{ row: { rowIndex: 0 }, rowIndex: 0 }, { row: { rowIndex: 1 }, rowIndex: 1 }];
    component.tickSheetDataGrid = {
      instance: { height: 0, scrolling: undefined, columnOption: () => {}, getVisibleRows: () => rows }
    };
    component.editIndex = 1;
    const rowSpy = spyOn(component.tickSheetDataGrid.instance, 'getVisibleRows').and.callThrough();
    const deleteSpy = spyOn(component, 'deleteRow').and.callFake(() => {});

    // Act
    component.deleteSelectedRow();
    fixture.detectChanges();

    // Assert
    expect(deleteSpy).toHaveBeenCalled();
    expect(rowSpy).toHaveBeenCalled();
  });

  describe('cancelEdit()', () => {
    it('should call deleteInvalidRow()', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      component.addCustomSizeVisible = false;
      component.searchItemStatus = false;
      component.pendingRunTakeoffId = 42;
      component.pendingRunRowIdx = 42;
      component.pendingRunId = 42;
      component.isEditing = true;
      component.editIndex = 42;
      const fakeEvent = { cancelBubble: false };
      const deleteSpy = spyOn(component, 'deleteInvalidRow');
      const editEmitSpy = spyOn(component.currentlyEditingTicksheet, 'emit');

      // Act
      component.cancelEdit(fakeEvent);
      fixture.detectChanges();

      // Assert
      expect(deleteSpy).toHaveBeenCalled();
      expect(editEmitSpy).toHaveBeenCalledWith(false);
      expect(component.isEditing).toBeFalsy();
      expect(component.editIndex).toEqual(-1);
    });

    it('should call cancelEditData()', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      component.addCustomSizeVisible = false;
      component.searchItemStatus = false;
      component.pendingRunTakeoffId = null;
      component.isEditing = true;
      component.editIndex = 42;
      const fakeEvent = { cancelBubble: false };
      component.tickSheetDataGrid = { instance: { cancelEditData() {} } };
      const cancelSpy = spyOn(component.tickSheetDataGrid.instance, 'cancelEditData');
      const editEmitSpy = spyOn(component.currentlyEditingTicksheet, 'emit');

      // Act
      component.cancelEdit(fakeEvent);
      fixture.detectChanges();

      // Assert
      expect(cancelSpy).toHaveBeenCalled();
      expect(editEmitSpy).toHaveBeenCalledWith(false);
      expect(component.isEditing).toBeFalsy();
      expect(component.editIndex).toEqual(-1);
    });
  });

  it('deleteInvalidRow() should call deleteRow()', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const rowIndex = 1;
    const id = 1;
    const takeOffId = 1;
    const deleteSpy = spyOn(component, 'deleteRow');

    // Act
    component.deleteInvalidRow(rowIndex, id, takeOffId);
    fixture.detectChanges();

    // Assert
    expect(deleteSpy).toHaveBeenCalled();
  });

  describe('getPricePerValue()', () => {
    it('should return a value if CH||UK and Mechanical||Electrical', () => {
      const appSettingsFacade = TestBed.get(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of({ region: Discriminator.CH, industry: DiscriminatorIndustry.Mechanical });
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.ngOnInit();
      const mockFittingData = {shortDescription: "other"} as TakeoffPartView;

      fixture.detectChanges();
      const result = component.getPricePerValue(mockFittingData);

      expect(result).toEqual("other");
    });

    it('should return a value if CA||US and Mechanical and type is count', () => {
      const appSettingsFacade = TestBed.get(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of({ region: Discriminator.CA, industry: DiscriminatorIndustry.Mechanical });
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.ngOnInit();
      const mockFittingData = {type:"count"} as TakeoffPartView;

      fixture.detectChanges();
      const result = component.getPricePerValue(mockFittingData);

      expect(result).toEqual("E");
    });

    it('should return a value if CA||US and Mechanical and type is length', () => {
      const appSettingsFacade = TestBed.get(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of({ region: Discriminator.US, industry: DiscriminatorIndustry.Mechanical });
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.ngOnInit();
      const mockFittingData = {type:"length"} as TakeoffPartView;

      fixture.detectChanges();
      const result = component.getPricePerValue(mockFittingData);

      expect(result).toEqual("Ft");
    });

    // TODO: result values must be added once Topaz is in place
    it('should return a value if CA||US and Electrical', () => {
      const appSettingsFacade = TestBed.get(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of({ region: Discriminator.US, industry: DiscriminatorIndustry.Electrical });
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.ngOnInit();
      const mockFittingData = {
        shortDescription: "Electrical test"
      } as TakeoffPartView;

      fixture.detectChanges();
      const result = component.getPricePerValue(mockFittingData);

      expect(result).toEqual("Electrical test");
    });
  });

  describe('onRowUpdating()', () => {
    it('should set newData values and call functions', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      const fakeEvent = {
        oldData: { fittingEntryId: undefined, itemId: 'b', sizeId: 2, unitPrice: 3, unitLabor: 4 },
        newData: { fittingEntryId: 'c', itemId: 'd', sizeId: <any>{ previousValue: 5 }, unitPrice: 6, unitLabor: 7 }
      };
      component.userQuantityEdit = false;
      component.editIndex = 42;
      component.updateRecord = () => {};
      const consolidateSpy = spyOn(component, 'consolidateChanges').and.callFake(() => ({}));
      const validSpy = spyOn(component, 'isValidRecord').and.callFake(() => true);

      // Act
      component.onRowUpdating(fakeEvent);
      fixture.detectChanges();

      // Assert
      expect(consolidateSpy).toHaveBeenCalled();
      expect(validSpy).toHaveBeenCalled();
      expect(component.userQuantityEdit).toBeTruthy();
      expect(component.editIndex).toEqual(-1);
      expect(fakeEvent.oldData.fittingEntryId).toEqual('b');
      expect(fakeEvent.newData.sizeId).toEqual(5);
      expect(fakeEvent.newData.unitPrice).toEqual(3);
      expect(fakeEvent.newData.unitLabor).toEqual(4);
    });

    it('should call updateRecord()', () => {
      // Takes the path of no oldData and newData

      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      const fakeEvent = {};
      const updateSpy = spyOn(component, 'updateRecord').and.callFake(() => {});

      // Act
      component.onRowUpdating(fakeEvent);
      fixture.detectChanges();

      // Assert
      expect(updateSpy).toHaveBeenCalled();
    });
  });

  it('updateRecord() should call getItemById() and saveRecord()', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const mockRecord = { itemName: 'a', itemId: 'b' };
    takeOffPartStub.itemName = 'c';
    const getSpy = spyOn(component, 'getItemById').and.callFake(() => takeOffPartStub);
    const saveSpy = spyOn(component, 'saveRecord').and.callFake(() => {});

    // Act
    component.updateRecord(mockRecord);
    fixture.detectChanges();

    // Assert
    expect(getSpy).toHaveBeenCalled();
    expect(saveSpy).toHaveBeenCalled();
    expect(mockRecord.itemName).toEqual('c');
  });

  it('consolidateChanges() combine data and return', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const oldData = { prop2: 'b', prop3: 'c' };
    const newData = { prop1: 'a' };

    // Act
    const result = component.consolidateChanges(oldData, newData);
    fixture.detectChanges();

    // Assert
    expect(result.prop1).toEqual('a');
    expect(result.prop2).toEqual('b');
    expect(result.prop3).toEqual('c');
  });

  describe('isValidRecord()', () => {
    it('should return true if record has all attributes', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      const mockRecord = {
        picklistId: 'a',
        itemId: 'b',
        sizeId: 'c',
        fittingEntryId: 'd',
        systemId: 'e',
        jobItem: 'f'
      };

      // Act
      const result = component.isValidRecord(mockRecord);
      fixture.detectChanges();

      // Assert
      expect(result).toBeTruthy();
    });

    it('should return false if record is missing attributes', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      const mockRecord = { sizeId: 'c' };

      // Act
      const result = component.isValidRecord(mockRecord);
      fixture.detectChanges();

      // Assert
      expect(result).toBeFalsy();
    });

    it('should return false if sizeId is not a string', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      const mockRecord = {
        picklistId: 'a',
        itemId: 'b',
        sizeId: {},
        fittingEntryId: 'd',
        systemId: 'e',
        jobItem: 'f'
      };

      // Act
      const result = component.isValidRecord(mockRecord);
      fixture.detectChanges();

      // Assert
      expect(result).toBeFalsy();
    });

    it('should return false if record itself is falsy', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
      const component = fixture.componentInstance;
      component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
      const mockRecord = undefined;

      // Act
      const result = component.isValidRecord(mockRecord);
      fixture.detectChanges();

      // Assert
      expect(result).toBeFalsy();
    });
  });

  it('onQuantityChanged() should call setValue()', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const data = { setValue: () => {} };
    const data2 = { foo: 'bar' };
    const setSpy = spyOn(data, 'setValue');

    // Act
    component.onQuantityChanged(data, data2);
    fixture.detectChanges();

    // Assert
    expect(setSpy).toHaveBeenCalledWith(data2);
  });

  it('showCreateNewSize() should set values', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    component.customSizeItem = undefined;
    component.addCustomSizeVisible = false;

    // Act
    component.showCreateNewSize();
    fixture.detectChanges();

    // Assert
    expect(component.customSizeItem).toBeDefined();
    expect(component.addCustomSizeVisible).toBeTruthy();
  });

  it('getItemById() should return the matching target', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const itemId = 'c';
    const mock1 = { ...takeOffPartStub, fittingEntryId: 'c', shortDescription: 'match' };
    const mock2 = { ...takeOffPartStub, fittingEntryId: 'd' };
    component.items = [mock1, mock2];

    // Act
    const result = component.getItemById(itemId);
    fixture.detectChanges();

    // Assert
    expect(result.fittingEntryId).toEqual('c');
    expect(result.shortDescription).toEqual('match');
  });

  it('onCreateJobItem() should create and set status', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const item: CreateJobItemModel = {
      estimateId: '',
      picklistId: '',
      itemName: '',
      size: '',
      shortDescription: '',
      catalogueNumber: ''
    };
    const contentServiceStub = TestBed.get(ContentDataService);
    const pickListFacadeStub = TestBed.get(PicklistsFacade);
    const setJobSpy = spyOn(contentServiceStub, 'setJobItemStatus');
    const createSpy = spyOn(pickListFacadeStub, 'createNewJobItem');

    // Act
    const result = component.onCreateJobItem(item);
    fixture.detectChanges();

    // Assert
    expect(setJobSpy).toHaveBeenCalled();
    expect(createSpy).toHaveBeenCalled();
  });

  it('onCancelJobItem() should set job item status', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const contentServiceStub = TestBed.get(ContentDataService);
    const setJobSpy = spyOn(contentServiceStub, 'setJobItemStatus');

    // Act
    component.onCancelJobItem();
    fixture.detectChanges();

    // Assert
    expect(setJobSpy).toHaveBeenCalled();
  });

  it('addTag() should return an object with name and tag properties', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const name = 'aaa';

    // Act
    const result = component.addTag(name);
    fixture.detectChanges();

    // Assert
    expect(result.name).toEqual('aaa');
    expect(result.tag).toBeTruthy();
  });

  it('addTagSize() should return an object with name and tag properties', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const name = 'aaa';

    // Act
    const result = component.addTagSize(name);
    fixture.detectChanges();

    // Assert
    expect(result.name).toEqual('aaa');
    expect(result.tag).toBeTruthy();
  });

  it('itemSearchEnterClick() should call click() on the createNew div', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const emptyNgOptionCollection: HTMLCollectionOf<Element> = document.createDocumentFragment().children;
    document.getElementsByClassName = jasmine.createSpy().and.returnValue(emptyNgOptionCollection);
    const createItemDiv = document.createElement('div');
    createItemDiv.click = jasmine.createSpy();
    document.getElementById = jasmine.createSpy().and.returnValue(createItemDiv);

    // Act
    component.itemSearchEnterClick();
    fixture.detectChanges();

    // Assert
    expect(document.getElementsByClassName).toHaveBeenCalled();
    expect(document.getElementById).toHaveBeenCalled();
    expect(createItemDiv.click).toHaveBeenCalled();
  });

  it('sizeSearchEnterClick() should call click() on the createNew div', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const emptyNgOptionCollection: HTMLCollectionOf<Element> = document.createDocumentFragment().children;
    document.getElementsByClassName = jasmine.createSpy().and.returnValue(emptyNgOptionCollection);
    const createItemDiv = document.createElement('div');
    createItemDiv.click = jasmine.createSpy();
    document.getElementById = jasmine.createSpy().and.returnValue(createItemDiv);

    // Act
    component.sizeSearchEnterClick();
    fixture.detectChanges();

    // Assert
    expect(document.getElementsByClassName).toHaveBeenCalled();
    expect(document.getElementById).toHaveBeenCalled();
    expect(createItemDiv.click).toHaveBeenCalled();
  });

  it('onCreateCustomSize() should call addCustomSize() and emit', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    component.addCustomSizeVisible = true;
    const sizeData: CustomSizeData = { laborHours: 2, unitPrice: 3, itemId: 'a', size: 'b' };
    const pickListFacadeStub = TestBed.get(PicklistsFacade);
    const addSpy = spyOn(pickListFacadeStub, 'addCustomSize');
    const emitSpy = spyOn(component.loadingEvent, 'emit');

    // Act
    component.onCreateCustomSize(sizeData);
    fixture.detectChanges();

    // Assert
    expect(addSpy).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith(false);
    expect(component.addCustomSizeVisible).toBeFalsy();
  });

  it('isManuallyChanged() should return the ManuallyChanged value', () => {
    // Arrange
    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    const mockCell = {
      data: { '42ManuallyChanged': 'foobar' },
      column: { dataField: 42 }
    };

    // Act
    const result = component.isManuallyChanged(mockCell);
    fixture.detectChanges();

    // Assert
    expect(result).toEqual('foobar');
  });

  describe('Content Search', () => {
    describe('Exsting Search', () => {
      it('should customize the text displayed when there are no search results for UK/CH users', () => {
        const ticksheetStateService: StateService = TestBed.get(StateService);
        ticksheetStateService.isEUContent$ = of(true);

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        const component = fixture.componentInstance;
        component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
        fixture.detectChanges();

        const contentDataService: ContentDataService = TestBed.get(ContentDataService);
        const setNoDataTextSpy = spyOn(contentDataService, 'setNoDataGridText');

        const addTakeoffComponent = fixture.debugElement
          .query(By.css('#addTakeoffTicksheet'))
          .injector.get(AddTakeoffComponent);
        addTakeoffComponent.onCreateCustomItem.emit({});
        fixture.detectChanges();

        expect(setNoDataTextSpy).toHaveBeenCalledWith('Use keywords to search the LUCKINSlive database');
      });

      it('should customize the text displayed when there are no search results for US users', () => {
        const ticksheetStateService: StateService = TestBed.get(StateService);
        ticksheetStateService.isEUContent$ = of(false);

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        const component = fixture.componentInstance;
        component.tickSheetDataGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
        fixture.detectChanges();

        const contentDataService: ContentDataService = TestBed.get(ContentDataService);
        const setNoDataTextSpy = spyOn(contentDataService, 'setNoDataGridText');

        const addTakeoffComponent = fixture.debugElement
          .query(By.css('#addTakeoffTicksheet'))
          .injector.get(AddTakeoffComponent);
        addTakeoffComponent.onCreateCustomItem.emit({});
        fixture.detectChanges();

        expect(setNoDataTextSpy).toHaveBeenCalledWith("Use keywords to search TruEst's item database");
      });

      it('should display the existing dialog when the feature flag is disabled for ticksheet', () => {
        const contentDataService = TestBed.get(ContentDataService) as ContentDataService;
        contentDataService.setSearchItemStatus = jasmine.createSpy('setSearchItemStatus');
        contentDataService.fittingId$ = EMPTY;
        const showSearchSource = new BehaviorSubject(false);
        contentDataService.searchItemStatus$ = showSearchSource.asObservable();
        contentDataService.setSearchItemStatus = showSearch => {
          showSearchSource.next(showSearch);
        };

        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: false });

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.componentInstance.tickSheetDataGrid = <any>{
          instance: { height: 0, scrolling: undefined, columnOption: () => {} }
        };
        fixture.detectChanges();

        // Act
        const addTakeoffComponent = fixture.debugElement
          .query(By.css('#addTakeoffTicksheet'))
          .injector.get(AddTakeoffComponent);
        addTakeoffComponent.onCreateCustomItem.emit({});
        fixture.detectChanges();

        // Assert
        const newSearchPopup = fixture.debugElement
          .query(By.css('#contentSearchExistingModal'))
          .injector.get(DxPopupTestDoubleComponent);
        expect(newSearchPopup.visible).toBeTruthy();
      });

      it('should display the existing dialog when the feature flag is disabled for graphical takeoff', () => {
        const contentDataService = TestBed.get(ContentDataService) as ContentDataService;
        contentDataService.setSearchItemStatus = jasmine.createSpy('setSearchItemStatus');
        contentDataService.fittingId$ = EMPTY;
        const showSearchSource = new BehaviorSubject(false);
        contentDataService.searchItemStatus$ = showSearchSource.asObservable();
        contentDataService.setSearchItemStatus = showSearch => {
          showSearchSource.next(showSearch);
        };

        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: false });

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.componentInstance.tickSheetDataGrid = <any>{
          instance: { height: 0, scrolling: undefined, columnOption: () => {} }
        };
        fixture.componentInstance.enableOST = true;
        fixture.detectChanges();

        // Act
        const addTakeoffComponent = fixture.debugElement
          .query(By.css('#addTakeoffGraphical'))
          .injector.get(AddTakeoffComponent);
        addTakeoffComponent.onCreateCustomItem.emit({});
        fixture.detectChanges();

        // Assert
        const newSearchPopup = fixture.debugElement
          .query(By.css('#contentSearchExistingModal'))
          .injector.get(DxPopupTestDoubleComponent);
        expect(newSearchPopup.visible).toBeTruthy();
      });

      it('should add the item to the picklist when the user adds a building data item from content search', () => {
        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: true });

        const contentDataService = TestBed.get(ContentDataService) as ContentDataService;
        const itemAddedSource = new Subject<string>();
        contentDataService.fittingId$ = itemAddedSource.asObservable();

        const createItemService = TestBed.get(CreateCustomItemService) as CreateCustomItemService;
        createItemService.createCustomItemFromCatalog = jasmine.createSpy('createCustomItemFromCatalog');

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.detectChanges();

        // Act
        itemAddedSource.next('building-data-fitting-id');

        // Assert
        expect(createItemService.createCustomItemFromCatalog).toHaveBeenCalledWith('building-data-fitting-id');
      });

      it('should add the item to the picklist when the user adds a Luckins item from content search', () => {
        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: true });

        const contentDataService = TestBed.get(ContentDataService) as ContentDataService;
        const itemAddedSource = new Subject<string>();
        contentDataService.tsiItemCode$ = itemAddedSource.asObservable();

        const createItemService = TestBed.get(CreateCustomItemService) as CreateCustomItemService;
        createItemService.createCustomItemFromCatalog = jasmine.createSpy('createCustomItemFromCatalog');

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.detectChanges();

        // Act
        itemAddedSource.next('luckings-fitting-id');

        // Assert
        expect(createItemService.createCustomItemFromCatalog).toHaveBeenCalledWith('luckings-fitting-id');
      });

      it('should close the search dialog when the user adds an item from content search', () => {
        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: true });

        const contentDataService = TestBed.get(ContentDataService) as ContentDataService;
        const fittingIdSource = new Subject<string>();
        contentDataService.fittingId$ = fittingIdSource.asObservable();
        contentDataService.setSearchItemStatus = jasmine.createSpy('setSearchItemStatus');

        const createItemService = TestBed.get(CreateCustomItemService) as CreateCustomItemService;
        createItemService.createCustomItemFromCatalog = () => {};

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.detectChanges();

        // Act
        fittingIdSource.next('fitting-id');

        // Assert
        expect(contentDataService.setSearchItemStatus).toHaveBeenCalledWith(false);
      });

      it('should display catalogueNumber column when isEUContent is true', () => {
        const stateServiceStub: StateService = TestBed.get(StateService);
        stateServiceStub.isCHLicense$ = of(true);

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.tickSheetDataGrid.instance.columnOption = jasmine.createSpy('columnOption');
        component.ngAfterViewInit();

        expect(component.tickSheetDataGrid.instance.columnOption).not.toHaveBeenCalledWith(
          'catalogueNumber',
          'visible',
          true
        );
      });

      it('should not display Takeoff List column when isHideSystems is true', () => {
        const stateServiceStub: StateService = TestBed.get(StateService);
        stateServiceStub.isHideSystems$ = of(true);

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.tickSheetDataGrid.instance.columnOption = jasmine.createSpy('columnOption');
        component.ngAfterViewInit();

        expect(component.tickSheetDataGrid.instance.columnOption).toHaveBeenCalledWith(
          'flatId',
          'visible',
          false
        );
      });

      it('should display Takeoff List column when isHideSystems is false', () => {
        const stateServiceStub: StateService = TestBed.get(StateService);
        stateServiceStub.isHideSystems$ = of(false);

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.tickSheetDataGrid.instance.columnOption = jasmine.createSpy('columnOption');
        component.ngAfterViewInit();

        expect(component.tickSheetDataGrid.instance.columnOption).not.toHaveBeenCalledWith(
          'flatId',
          'visible',
          false
        );
      });

      it('should be pre-configured to search for the specified item', () => {
        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: false });

        const contentDataService = TestBed.get(ContentDataService) as ContentDataService;
        contentDataService.searchItemProvided = jasmine.createSpy('searchItemProvided');

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.detectChanges();

        // Act
        const addTakeoff = fixture.debugElement
          .query(By.directive(AddTakeoffComponent))
          .injector.get(AddTakeoffComponent);
        addTakeoff.onCreateCustomItem.emit({ itemName: 'custom-item-name' });

        // Assert
        expect(contentDataService.searchItemProvided).toHaveBeenCalledWith('custom-item-name');
      });
    });

    describe('New Search', () => {
      it('should display the search dialog when the content search feature flag is enabled for ticksheet', () => {
        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: true });

        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimates$ = of(<any>{ id: 'estimate-id' });

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.componentInstance.tickSheetDataGrid = <any>{
          instance: { height: 0, scrolling: undefined, columnOption: () => {} }
        };
        fixture.detectChanges();

        // Act
        const addTakeoffComponent = fixture.debugElement
          .query(By.css('#addTakeoffTicksheet'))
          .injector.get(AddTakeoffComponent);
        addTakeoffComponent.onCreateCustomItem.emit({});
        fixture.detectChanges();

        // Assert
        const searchDialog = fixture.debugElement
          .query(By.directive(ContentSearchDialogComponent))
          .injector.get(ContentSearchDialogComponent);
        expect(searchDialog.visible).toBeTruthy();
      });

      it('should display the search dialog when the content search feature flag is enabled for graphical takeoff', () => {
        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: true });

        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimates$ = of(<any>{ id: 'estimate-id' });

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.componentInstance.tickSheetDataGrid = <any>{
          instance: { height: 0, scrolling: undefined, columnOption: () => {} }
        };
        fixture.componentInstance.enableOST = true;
        fixture.detectChanges();

        // Act
        const addTakeoffComponent = fixture.debugElement
          .query(By.css('#addTakeoffGraphical'))
          .injector.get(AddTakeoffComponent);
        addTakeoffComponent.onCreateCustomItem.emit({});
        fixture.detectChanges();

        // Assert
        const searchDialog = fixture.debugElement
          .query(By.directive(ContentSearchDialogComponent))
          .injector.get(ContentSearchDialogComponent);
        expect(searchDialog.visible).toBeTruthy();
      });

      it('should display the search dialog when the estimate industry is electrical for ticksheet', () => {
        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: false });

        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimates$ = of(<any>{ id: 'estimate-id' , industry: 'Electrical'});

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.componentInstance.tickSheetDataGrid = <any>{
          instance: { height: 0, scrolling: undefined, columnOption: () => {} }
        };
        fixture.detectChanges();

        // Act
        const addTakeoffComponent = fixture.debugElement
          .query(By.css('#addTakeoffTicksheet'))
          .injector.get(AddTakeoffComponent);
        addTakeoffComponent.onCreateCustomItem.emit({});
        fixture.detectChanges();

        // Assert
        const searchDialog = fixture.debugElement
          .query(By.directive(ContentSearchDialogComponent))
          .injector.get(ContentSearchDialogComponent);
        expect(searchDialog.visible).toBeTruthy();
      });

      it('should display the search dialog when estimate industry is electrical for graphical takeoff', () => {
        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: false });

        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimates$ = of(<any>{ id: 'estimate-id' , industry: 'Electrical'});

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.componentInstance.tickSheetDataGrid = <any>{
          instance: { height: 0, scrolling: undefined, columnOption: () => {} }
        };
        fixture.componentInstance.enableOST = true;
        fixture.detectChanges();

        // Act
        const addTakeoffComponent = fixture.debugElement
          .query(By.css('#addTakeoffGraphical'))
          .injector.get(AddTakeoffComponent);
        addTakeoffComponent.onCreateCustomItem.emit({});
        fixture.detectChanges();

        // Assert
        const searchDialog = fixture.debugElement
          .query(By.directive(ContentSearchDialogComponent))
          .injector.get(ContentSearchDialogComponent);
        expect(searchDialog.visible).toBeTruthy();
      });

      it('should NOT display the search dialog when the content search feature flag is disabled', () => {
        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: false });

        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimates$ = of(<any>{ id: 'estimate-id'});

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.componentInstance.tickSheetDataGrid = <any>{
          instance: { height: 0, scrolling: undefined, columnOption: () => {} }
        };
        fixture.componentInstance.enableOST = true;
        fixture.detectChanges();

        // Act
        const addTakeoffComponent = fixture.debugElement
          .query(By.css('#addTakeoffGraphical'))
          .injector.get(AddTakeoffComponent);
        addTakeoffComponent.onCreateCustomItem.emit({});
        fixture.detectChanges();

        // Assert
        const searchDialog = fixture.debugElement
          .query(By.directive(ContentSearchDialogComponent))
          .injector.get(ContentSearchDialogComponent);
        expect(searchDialog.visible).toBeFalsy();
      });

      it('should NOT display the search dialog when the estimate industry is non-electrical', () => {
        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: false });

        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimates$ = of(<any>{ id: 'estimate-id'});

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.componentInstance.tickSheetDataGrid = <any>{
          instance: { height: 0, scrolling: undefined, columnOption: () => {} }
        };
        fixture.componentInstance.enableOST = true;
        fixture.detectChanges();

        // Act
        const addTakeoffComponent = fixture.debugElement
          .query(By.css('#addTakeoffGraphical'))
          .injector.get(AddTakeoffComponent);
        addTakeoffComponent.onCreateCustomItem.emit({});
        fixture.detectChanges();

        // Assert
        const searchDialog = fixture.debugElement
          .query(By.directive(ContentSearchDialogComponent))
          .injector.get(ContentSearchDialogComponent);
        expect(searchDialog.visible).toBeFalsy();
      });

      it('should NOT display the search dialog until the user has requested to search for an item', () => {
        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: true });

        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimates$ = of(<any>{ id: 'estimate-id'});

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.componentInstance.tickSheetDataGrid = <any>{
          instance: { height: 0, scrolling: undefined, columnOption: () => {} }
        };
        fixture.componentInstance.enableOST = true;
        fixture.detectChanges();

        const searchDialogInitial = fixture.debugElement
          .query(By.directive(ContentSearchDialogComponent))
          .injector.get(ContentSearchDialogComponent);

          expect(searchDialogInitial.visible).toBeFalsy();

        // Act
        const addTakeoffComponent = fixture.debugElement
          .query(By.css('#addTakeoffGraphical'))
          .injector.get(AddTakeoffComponent);
        addTakeoffComponent.onCreateCustomItem.emit({});
        fixture.detectChanges();

        // Assert
        const searchDialogActioned = fixture.debugElement
          .query(By.directive(ContentSearchDialogComponent))
          .injector.get(ContentSearchDialogComponent);

        expect(searchDialogActioned.visible).toBeTruthy();
      });

      it('should be pre-configured to search for the specified item', () => {
        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: true });
        //ticksheetStateService.isUkLicense$ = of(true);

        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimates$ = of(<any>{ id: 'estimate-id' });

        const contentSearchService = TestBed.get(ContentSearchService) as ContentSearchService;
        contentSearchService.options.searchTerm = '';

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.detectChanges();

        // Act
        const addTakeoff = fixture.debugElement
          .query(By.directive(AddTakeoffComponent))
          .injector.get(AddTakeoffComponent);
        addTakeoff.onCreateCustomItem.emit({ itemName: 'custom-item-name' });

        // Assert
        expect(contentSearchService.options.searchTerm).toEqual('custom-item-name');
      });

      it('should display the create new item dialog when the create new action is emitted from content search', () => {
        const ticksheetStateService = TestBed.get(StateService) as StateService;
        ticksheetStateService.featureFlagData$ = of(<any>{ TruEst_ContentSearch: true });

        const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
        estimatesFacade.selectedEstimates$ = of(<any>{ id: 'estimate-id' });

        const contentDataService = TestBed.get(ContentDataService) as ContentDataService;
        contentDataService.setJobItemStatus = jasmine.createSpy('setJobItemStatus');

        const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
        fixture.detectChanges();
        const searchDialog = fixture.debugElement
          .query(By.directive(ContentSearchDialogComponent))
          .injector.get(ContentSearchDialogComponent);

        // Act
        searchDialog.createNewItemClick.emit();

        // Assert
        expect(contentDataService.setJobItemStatus).toHaveBeenCalledWith(true);
      });
    });
  });

  it('should hide sizeId column when isCHLicense is true', () => {
    const stateServiceStub: StateService = TestBed.get(StateService);
    stateServiceStub.isCHLicense$ = of(true);

    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.tickSheetDataGrid.instance.columnOption = jasmine.createSpy('columnOption');
    component.ngAfterViewInit();

    expect(component.tickSheetDataGrid.instance.columnOption).toHaveBeenCalledWith('sizeId', 'visible', false);
  });

  it('should not hide sizeId column when isCHLicense is false', () => {
    const stateServiceStub: StateService = TestBed.get(StateService);
    stateServiceStub.isCHLicense$ = of(false);

    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.tickSheetDataGrid.instance.columnOption = jasmine.createSpy('columnOption');
    component.ngAfterViewInit();

    expect(component.tickSheetDataGrid.instance.columnOption).not.toHaveBeenCalledWith('sizeId', 'visible', false);
  });

  it('should show drawOption column when isCountLengthEnabled feature is enabled and digital drawing drawings exist', () => {
    const stateServiceStub: StateService = TestBed.get(StateService);
    stateServiceStub.isCountLengthEnabled$ = of(true);

    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = of(<any>[{ isDigitalDrawing: true}]);

    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.tickSheetDataGrid.instance.columnOption = jasmine.createSpy('columnOption');
    component.ngAfterViewInit();

    expect(component.tickSheetDataGrid.instance.columnOption).not.toHaveBeenCalledWith('drawOption', 'visible', false);
  });

  it('should hide drawOption column when isCountLengthEnabled feature is enabled and digital drawing drawings do not exist', () => {
    const stateServiceStub: StateService = TestBed.get(StateService);
    stateServiceStub.isCountLengthEnabled$ = of(true);

    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = of(<any>[{ isDigitalDrawing: false}]);

    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.tickSheetDataGrid.instance.columnOption = jasmine.createSpy('columnOption');
    component.ngAfterViewInit();

    expect(component.tickSheetDataGrid.instance.columnOption).not.toHaveBeenCalledWith('drawOption', 'visible', false);
  });


  it('should hide drawOption column when feature isCountLengthEnabled is disabled', () => {
    const stateServiceStub: StateService = TestBed.get(StateService);
    stateServiceStub.isCountLengthEnabled$ = of(false);

    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = of(<any>[{ isDigitalDrawing: true}]);


    const fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.tickSheetDataGrid.instance.columnOption = jasmine.createSpy('columnOption');
    component.ngAfterViewInit();

    expect(component.tickSheetDataGrid.instance.columnOption).not.toHaveBeenCalledWith('drawOption', 'visible', false);
  });
});
