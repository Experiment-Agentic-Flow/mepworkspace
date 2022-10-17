import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ScalesSettingsComponent } from './scales-settings.component';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { ScalesSettingsGridConfig } from './configuration/scales-settings-grid.config';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { ConfirmationDialog } from '@hcworkspace/shared/legacy/ui';
import { StateService } from '../../application-services/state.service';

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
      };
    },
  };

  const confirmationDialogStub: ConfirmationDialog = <any>{
    deleteConfirmation() {},
  };

  const stateServiceStub = {
    region$: of(null),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ScalesSettingsComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: ScalesFacade, useFactory: () => scalesFacadetub },
        { provide: ScalesSettingsGridConfig, useFactory: () => scalesGridConfigMock },
        { provide: TranslocoService },
        { provide: ConfirmationDialog, useValue: confirmationDialogStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ScalesSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should configure the grid options', () => {
      fixture.detectChanges();

      expect(component.gridOptions).toEqual(
        jasmine.objectContaining({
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

  describe('onToolbarPreparing', () => {
    it('should add the search panel to the beginning of the toolbar', () => {
      const fixture = TestBed.createComponent(ScalesSettingsComponent);
      const component = fixture.componentInstance;

      component.gridOptions.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [
            {
              id: 132557,
              name: '1/39 = 1',
              screenLength: 1,
              screenLengthUoM: 'Inches',
              drawingLength: 5,
              drawingUoM: 'Meters',
              category: 'Metric',
            },
          ],
        },
      });
      fixture.detectChanges();

      const args = <any>{ toolbarOptions: { items: [{ location: 'before', name: 'searchPanel' }] } };
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onToolbarPreparing(args);
      fixture.detectChanges();
      expect(args.toolbarOptions.items[2]).toEqual({ location: 'before', name: 'searchPanel' });
    });
  });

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
    const expectedSpy = spyOn(scalesFacade, 'createScale');

    component.onScaleCreated(scale);
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
  });

  it('should call cancelScaleDialog() on scales facade when onCreateScaleCanceled emits', () => {
    const fixture = TestBed.createComponent(ScalesSettingsComponent);
    const component = fixture.componentInstance;
    const scalesFacade = TestBed.inject(ScalesFacade);
    const expectedSpy = spyOn(scalesFacade, 'cancelScaleDialog');

    component.onCreateScaleCanceled();
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
  });

  describe('createScale', () => {
    it('should call openCreateScaleDialog on the scales facade', () => {
      const fixture = TestBed.createComponent(ScalesSettingsComponent);
      const component = fixture.componentInstance;
      const scalesFacade = TestBed.inject(ScalesFacade);
      const expectedSpy = spyOn(scalesFacade, 'openCreateScaleDialog');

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
      spyOn(mockEvent.component, 'getSelectedRowKeys');
      spyOn(mockEvent.component, 'deselectRows');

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
    let confirmationDialogStub;
    let scalesFacadeStub;

    beforeEach(() => {
      confirmationDialogStub = TestBed.inject(ConfirmationDialog);
      scalesFacadeStub = TestBed.inject(ScalesFacade);
      fixture = TestBed.createComponent(ScalesSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      scalesFacadeStub.setSelectedScale = jasmine.createSpy('setSelectedScale');
    });

    it('should call scalesFacade.deleteScale if dialogResult is true', () => {
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      const deleteScaleSpy = spyOn(scalesFacadeStub, 'deleteScale');

      component.deleteScale();
      fixture.detectChanges();

      expect(deleteScaleSpy).toHaveBeenCalled();
    });

    it('should deselectAll if dialogResult is true', () => {
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };
      const gridSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
      component.deleteScale();

      expect(gridSpy).toHaveBeenCalled();
    });

    it('should NOT call scalesFacade.deleteScale with the selectedScaleId if dialogResult is false', () => {
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });
      const deleteScaleSpy = spyOn(scalesFacadeStub, 'deleteScale');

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
