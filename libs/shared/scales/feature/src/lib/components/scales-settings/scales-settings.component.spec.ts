import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs/internal/observable/of';
import { ScalesSettingsComponent } from './scales-settings.component';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { ScalesSettingsGridConfig } from './configuration/scales-settings-grid.config';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import * as dialog from 'devextreme/ui/dialog';

describe('ScalesSettingsComponent', () => {
  let component: ScalesSettingsComponent;
  let fixture: ComponentFixture<ScalesSettingsComponent>;
  const scalesFacadetub = {
    isScalesLoaded$: of(),
    scales$: of(),
    scaleCreated$: of(),
    createScale() {},
    openCreateScaleDialog(){},
    cancelScaleDialog(){},
    setSelectedScale(scaleId) { },
    deleteScale() { }
  };

  const scalesGridConfigMock = {
    getGridOptions() {
      return {
        editing: {
          mode: ""
        },
        scrolling: {
          showScrollbar: "",
          mode: "",
          rowRenderingMode: ""
        },
        remoteOperations: false,
        paging: {
          pageSize: 0,
          enabled: false,
        },
        dataSource: {
          data: [{ id: "test" }]
        },
        wordWrapEnabled: false,
        hoverStateEnabled: false,
        onSelectionChanged: undefined,
        onRowClick: undefined
      }
    }
  }

  const confirmationDialogStub: ConfirmationDialog = <any>{
    deleteConfirmation() { }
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
      ]
    })
      .compileComponents();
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

      expect(component.gridOptions).toEqual(jasmine.objectContaining({
        editing: {
          mode: "cell"
        },
        scrolling: {
          showScrollbar: "onHover",
          mode: "virtual",
          rowRenderingMode: "virtual"
        },
        paging: {
          pageSize: 25,
          enabled: true
        },
        wordWrapEnabled: false,
        hoverStateEnabled: true,
      }));

    });
  });

  it('should assign observables from the settingsFacade on ngOnInit()', () => {
    const scalesFacade = TestBed.inject(ScalesFacade);
    scalesFacade.isScalesLoaded$ = of(false);
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.isScalesLoaded$).toEqual(scalesFacade.isScalesLoaded$);
  });

  it('should assign scales data to gridOptions dataSource', () => {
    const scalesFacade = TestBed.inject(ScalesFacade);
    scalesFacade.scales$ = of([{ id: 132557, name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches", drawingLength: 5, drawingUoM: "Meters", category: "Metric" }])

    const fixture = TestBed.createComponent(ScalesSettingsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    scalesFacade.scales$.subscribe(data => {
      expect(component.gridOptions.dataSource).toEqual(data);
    });
  });

  describe('onToolbarPreparing', () => {
    it('should add the search panel to the beginning of the toolbar', () => {
      const fixture = TestBed.createComponent(ScalesSettingsComponent);
      const component = fixture.componentInstance;

      component.gridOptions.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [{ id: 132557, name: '1/39 = 1', screenLength: 1, screenLengthUoM: 'Inches', drawingLength: 5, drawingUoM: 'Meters', category: 'Metric' }],
        },
      });
      fixture.detectChanges();

      const args = { toolbarOptions: { items: [{ location: 'before', name: 'searchPanel' }] } };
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
      screenLength:1,
      screenLengthUoM: { name:'cm' },
      drawingLength: 1,
      drawingLengthUoM: { name: 'feet'},
      scaleType: 'custom'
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
          getSelectedRowKeys() { return 'test-id' },
          deselectRows() { }
        }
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
    it('should call onSelectionChanged() when selectedRowsData have data', () => {
      const fixture = TestBed.createComponent(ScalesSettingsComponent);
      const component = fixture.componentInstance;
      const event = { selectedRowsData: [{ name: 'test', id: '123' }] }
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onSelectionChanged(event);
      expect(component.selectionChangedRaised).toBeTruthy();
    });

    it('should call onSelectionChanged() when selectedRowsData have no data', () => {
      const fixture = TestBed.createComponent(ScalesSettingsComponent);
      const component = fixture.componentInstance;
      const event = { selectedRowsData: [] }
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
      component.selectedRowsData = <any>{ name: 'test', id: '123' };
      fixture.detectChanges();

      scalesFacadeStub.setSelectedScale = jasmine.createSpy('setSelectedScale');
    });

    it('should call deleteConfirmation if selectedRowsData is set', async () => {
      spyOn(dialog, 'custom');
      const deleteSpy = spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });

      component.deleteScale();

      await fixture.whenStable();

      expect(deleteSpy).toHaveBeenCalled();
    });

    it('should NOT call deleteConfirmation if selectedRowsData is NOT set', async () => {
      component.selectedRowsData = null;
      const deleteSpy = spyOn(confirmationDialogStub, 'deleteConfirmation');

      component.deleteScale();
      fixture.detectChanges();

      await fixture.whenStable();

      expect(deleteSpy).not.toHaveBeenCalled();
    });

    it('should call scalesFacadeStub.deleteScale with the selectedScaleId if dialogResult is true', async () => {
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      const deleteScaleSpy = spyOn(scalesFacadeStub, 'deleteScale');

      component.deleteScale();
      fixture.detectChanges();

      await fixture.whenStable();

      expect(deleteScaleSpy).toHaveBeenCalledWith('123');
    });

    it('should deselectAll if dialogResult is true', async () => {
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() { } }
        }
      }
      const gridSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
      component.deleteScale();

      expect(gridSpy).toHaveBeenCalled();
    });

    it('should NOT call scalesFacade.deleteScale with the selectedScaleId if dialogResult is false', async () => {
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });
      const deleteScaleSpy = spyOn(scalesFacadeStub, 'deleteScale');

      component.deleteScale();
      fixture.detectChanges();

      await fixture.whenStable();

      expect(deleteScaleSpy).not.toHaveBeenCalled();
    });
  });

  describe('clearSelectedScale', () => {
    it('should set selectedScaleId to null', () => {
      component.selectedRowsData = <any>{};
      const setSelectedSpy = spyOn(component, 'setSelectedScale');
      component.clearSelectedScale(true);

      expect(setSelectedSpy).toHaveBeenCalled();
    });

    it('should pass false to clearSelectedScale', () => {
      component.selectedRowsData = <any>{};
      const setSelectedSpy = spyOn(component, 'setSelectedScale');
      component.clearSelectedScale(false);

      expect(setSelectedSpy).not.toHaveBeenCalled();
    });
  });

});