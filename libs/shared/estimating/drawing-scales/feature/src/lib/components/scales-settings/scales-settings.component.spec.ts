import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ScalesSettingsGridConfig } from './configuration/scales-settings-grid.config';
import { ScalesSettingsComponent } from './scales-settings.component';

describe('ScalesSettingsComponent', () => {
  let component: ScalesSettingsComponent;
  let fixture: ComponentFixture<ScalesSettingsComponent>;
  const scalesFacadetub = {
    isScalesLoaded$: of(),
    scales$: of(),
    scaleCreated$: of(),
    createScale() {},
    openCreateScaleDialog() {},
    cancelScaleDialog() {},
    setSelectedScale(scaleId) {},
    deleteScale() {},
    clearSelectedScale() {},
  };

  const scalesGridConfigMock = {
    getGridOptions() {
      return {
        editing: {
          mode: '',
        },
        scrolling: {
          showScrollbar: '',
        },
        remoteOperations: false,
        paging: {
          pageSize: 0,
          enabled: false,
        },
        dataSource: {
          data: [{ id: 'test' }],
        },
        sorting: { mode: 'single' },
        wordWrapEnabled: false,
        hoverStateEnabled: false,
        onSelectionChanged: undefined,
        onRowClick: undefined,
        toolbarOptions: { items: [], showColumnGrouping: false, showColumnPicker: false },
      };
    },
  };

  const dialogServiceStub: MepDialogService = <any>{
    deleteConfirmation() {},
  };

  const stateServiceStub = {
    region$: of(null),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [ScalesSettingsComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: ScalesFacade, useFactory: () => scalesFacadetub },
        { provide: ScalesSettingsGridConfig, useFactory: () => scalesGridConfigMock },
        { provide: TranslocoService },
        { provide: MepDialogService, useValue: dialogServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ScalesSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should configure the grid options', () => {
      fixture.detectChanges();

      expect(component.gridOptions).toEqual(
        expect.objectContaining({
          editing: {
            mode: 'cell',
          },
          scrolling: {
            showScrollbar: 'onHover',
          },
          paging: {
            pageSize: 100,
            enabled: true,
          },
          sorting: { mode: 'single' },
          wordWrapEnabled: false,
          hoverStateEnabled: true,
        })
      );
    });
  });

  it('should assign observables from the settingsFacade on ngOnInit()', () => {
    const scalesFacade = TestBed.inject(ScalesFacade);
    scalesFacade.isScalesLoaded$ = of(false);
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.isScalesLoaded$).toEqual(scalesFacade.isScalesLoaded$);
  });

  it('should assign scales data to gridOptions dataSource when region is US', () => {
    const scalesFacade = TestBed.inject(ScalesFacade);
    scalesFacade.scales$ = of([
      {
        id: '132557',
        name: '1/39 = 1',
        screenLength: 1,
        screenLengthUoM: 'Inches',
        drawingLength: 5,
        drawingUoM: null,
        category: 'Metric',
      },
    ]);

    const stateService = TestBed.inject(StateService);
    stateService.region$ = of('US');
    const fixture = TestBed.createComponent(ScalesSettingsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    scalesFacade.scales$.subscribe((data) => {
      expect(component.gridOptions.dataSource).toEqual(data);
    });
  });

  it('should assign scales data to gridOptions dataSource when region is UK', waitForAsync(() => {
    const scalesFacade = TestBed.inject(ScalesFacade);
    scalesFacade.scales$ = of([
      {
        id: '132557',
        name: '1/39 = 1',
        screenLength: 1,
        screenLengthUoM: 'Inches',
        drawingLength: 5,
        drawingUoM: null,
        category: 'Metric',
      },
    ]);

    const stateService = TestBed.inject(StateService);
    stateService.region$ = of('UK');
    const fixture = TestBed.createComponent(ScalesSettingsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    scalesFacade.scales$.subscribe((data) => {
      expect(component.gridOptions.dataSource).toEqual(data);
    });
  }));

  it('should call createScale() on scales facade when onScaleCreated emits', () => {
    const fixture = TestBed.createComponent(ScalesSettingsComponent);
    const component = fixture.componentInstance;

    const scale = <any>{
      name: 'data',
      screenLength: 1,
      screenLengthUoM: { name: 'cm' },
      drawingLength: 1,
      drawingLengthUoM: { name: 'feet' },
      scaleType: 'custom',
    };
    const scalesFacade = TestBed.inject(ScalesFacade);
    const expectedSpy = jest.spyOn(scalesFacade, 'createScale');

    component.onScaleCreated(scale);
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
  });

  it('should call cancelScaleDialog() on scales facade when onCreateScaleCanceled emits', () => {
    const fixture = TestBed.createComponent(ScalesSettingsComponent);
    const component = fixture.componentInstance;
    const scalesFacade = TestBed.inject(ScalesFacade);
    const expectedSpy = jest.spyOn(scalesFacade, 'cancelScaleDialog');

    component.onCreateScaleCanceled();
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
  });

  describe('createScale', () => {
    it('should call openCreateScaleDialog on the scales facade', () => {
      const fixture = TestBed.createComponent(ScalesSettingsComponent);
      const component = fixture.componentInstance;
      const scalesFacade = TestBed.inject(ScalesFacade);
      const expectedSpy = jest.spyOn(scalesFacade, 'openCreateScaleDialog');

      component.createScale();
      fixture.detectChanges();

      expect(expectedSpy).toHaveBeenCalled();
    });
  });

  describe('onRowClick', () => {
    it('should deselect the rows on the data grid when selectionChangedRaised is false', () => {
      const mockEvent = {
        component: {
          getSelectedRowKeys() {
            return 'test-id';
          },
          deselectRows() {},
        },
      };

      const fixture = TestBed.createComponent(ScalesSettingsComponent);
      const component = fixture.componentInstance;
      component.selectionChangedRaised = false;
      jest.spyOn(mockEvent.component, 'getSelectedRowKeys');
      jest.spyOn(mockEvent.component, 'deselectRows');

      component.onRowClick(mockEvent);

      expect(mockEvent.component.getSelectedRowKeys).toHaveBeenCalled();
      expect(mockEvent.component.deselectRows).toHaveBeenCalled();
      expect(component.selectionChangedRaised).toBe(false);
    });

    it('should not deselect the rows on the data grid when selectionChangedRaised is true', () => {
      const fixture = TestBed.createComponent(ScalesSettingsComponent);
      const component = fixture.componentInstance;
      component.selectionChangedRaised = true;
      component.onRowClick(<any>{});
      expect(component.selectionChangedRaised).toBe(false);
    });
  });

  describe('onSelectionChanged', () => {
    it('should call onSelectionChanged() when event.selectedRowsData have data', () => {
      const fixture = TestBed.createComponent(ScalesSettingsComponent);
      const component = fixture.componentInstance;
      const event = <any>{ selectedRowsData: [{ name: 'test', id: '123' }] };
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onSelectionChanged(event);
      expect(component.selectionChangedRaised).toBeTruthy();
    });

    it('should call onSelectionChanged() when event.selectedRowsData have no data', () => {
      const fixture = TestBed.createComponent(ScalesSettingsComponent);
      const component = fixture.componentInstance;
      const event = <any>{ selectedRowsData: [] };
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onSelectionChanged(event);
      expect(component.selectionChangedRaised).toBeTruthy();
    });
  });

  describe('deleteScale', () => {
    let dialogService;
    let scalesFacade;

    beforeEach(() => {
      dialogService = TestBed.inject(MepDialogService);
      scalesFacade = TestBed.inject(ScalesFacade);
      fixture = TestBed.createComponent(ScalesSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      scalesFacade.setSelectedScale = jest.fn();
    });

    it('should call scalesFacade.deleteScale if dialogResult is true', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      const deleteScaleSpy = jest.spyOn(scalesFacade, 'deleteScale');

      component.deleteScale();
      fixture.detectChanges();

      expect(deleteScaleSpy).toHaveBeenCalled();
    });

    it('should deselectAll if dialogResult is true', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });

      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };
      const gridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
      component.deleteScale();

      expect(gridSpy).toHaveBeenCalled();
    });

    it('should NOT call scalesFacade.deleteScale with the selectedScaleId if dialogResult is false', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(false) });
      const deleteScaleSpy = jest.spyOn(scalesFacade, 'deleteScale');

      component.deleteScale();
      fixture.detectChanges();

      expect(deleteScaleSpy).not.toHaveBeenCalled();
    });
  });

  it('isMetric should return false if the length type is Feet or Inches', () => {
    const lengthType = 'Feet';
    const result = component.isMetric(lengthType);
    expect(result).toBe(false);
  });

  it('isMetric should return true if the length type is Centimeters or Meters', () => {
    const lengthType = 'Centimeters';
    const result = component.isMetric(lengthType);
    expect(result).toBe(true);
  });
});
