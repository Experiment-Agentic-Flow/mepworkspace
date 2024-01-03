import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { DimensionsComponent } from './dimensions.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { EMPTY, Observable, of } from 'rxjs';
import { Dimension, Shape } from '@hcworkspace/shared/hvac/standards/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { UnitConversionService } from '../../services/unit-conversion.service';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DimensionsGridConfig } from './configuration/dimensions-grid-config';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => { }),
    cloneDeep: jest.fn((options) => options),
  };
});

@Directive({
  selector: '[mepSpinner]',
  standalone: true
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('DimensionsComponent', () => {
  let component: DimensionsComponent;
  let fixture: ComponentFixture<DimensionsComponent>;
  let hvacFacade: HvacStandardsFacade;
  let gridConfigStub: DimensionsGridConfig;

  const mockGridOptions: MEPGridOptions = {
    columns: [{name:"gauge", lookup:{dataSource:[]}}],
    editing: {
      mode: 'cell'
    },
    wordWrapEnabled: true,
    height: '100%',
    width: '100%',
    scrolling: {
      showScrollbar: 'onHover'
    },
    dataSource: [],
    showBorders: false,
    hoverStateEnabled: false,
    showColumnLines: true,
    showColumnHeaders: false,
    showRowLines: true,
    selection: {
      showRowSelector:true
    },
    toolbarOptions:{
      visible: true,
      items:[], 
      showColumnGrouping: true,
      showColumnPicker: true,
    }
  };
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToDisplay() { return 0.0 },
    convertToSave() { return 0.0 },
    getDisplayMinLongSideDimension() { return 25 },
    getDisplayMaxLongSideDimension() { return 9982 },
  };


  const translocoServiceStub = MockService(TranslocoService, <any>{
    selectTranslate(key) {
      return of(key);
    },
    translate(key) {
      return key;
    },
    config: {
      availableLangs: ['en-en'],
      defaultLang: 'en-en',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  });

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);
    hvacFacade.dimensions$ = new Observable<Dimension[]>();

    gridConfigStub = MockService(DimensionsGridConfig, {
      getGridOptions (shape: string, onDimensionColumnDuplicateValidation: (event: any) => boolean)  {
        return mockGridOptions;
      }
    });

    TestBed.overrideComponent(
      DimensionsComponent,
      {
        set: {
          providers: [{
            provide: UnitConversionService,
            useFactory: () => unitConversionServiceStub,
          }, {
            provide: DimensionsGridConfig,
            useValue: gridConfigStub
          }]
        }
      }
    );
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule, DimensionsComponent, MepSpinnerDirectiveStub],
      providers: [

        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        { provide: HvacStandardsFacade, useValue: hvacFacade },
        {
          provide: MepDialogService,
          useFactory: () => MockService(MepDialogService, { deleteConfirmation() { } } as any),
        }, {
          provide: DimensionsGridConfig,
          useValue: gridConfigStub
        }
      ],

      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
      .compileComponents();

      fixture = TestBed.createComponent(DimensionsComponent);
      component = fixture.componentInstance;
      component.shape = Shape.Rectangular;
  
      hvacFacade.selectedPressureClassId$ = new Observable<string>();
      hvacFacade.dimensions$ = new Observable<Dimension[]>();
  
      fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    describe('events', () => {
      it('should define gridOptions.onSaved', () => {
        component.gridOptions.onSaved = null;
        jest.spyOn(component, 'onSaved').mockImplementation();

        component.ngOnInit();
        component.gridOptions.onSaved(null);

        expect(component.gridOptions.onSaved).not.toBeNull();
        expect(component.onSaved).toHaveBeenCalledWith(null);
      });

      it('should define gridOptions.onFocusedCellChanged', () => {
        component.gridOptions.onFocusedCellChanged = null;
        jest.spyOn(component, 'onFocusedCellChanged').mockImplementation();

        component.ngOnInit();
        component.gridOptions.onFocusedCellChanged(null);

        expect(component.gridOptions.onFocusedCellChanged).not.toBeNull();
        expect(component.onFocusedCellChanged).toHaveBeenCalledWith(null);
      });

      it('should define gridOptions.onContentReady', () => {
        component.gridOptions.onContentReady = null;
        jest.spyOn(component, 'onContentReady').mockImplementation();

        component.ngOnInit();
        component.gridOptions.onContentReady(null);

        expect(component.gridOptions.onContentReady).not.toBeNull();
        expect(component.onContentReady).toHaveBeenCalledWith(null);
      });

      it('should define gridOptions.onSelectionChanged', () => {
        component.gridOptions.onSelectionChanged = null;
        jest.spyOn(component, 'onSelectionChanged').mockImplementation();

        component.ngOnInit();
        component.gridOptions.onSelectionChanged(null);

        expect(component.gridOptions.onSelectionChanged).not.toBeNull();
        expect(component.onSelectionChanged).toHaveBeenCalledWith(null);
      });
    });

    describe('selectedPressureClassId', () => {
      const pressureClassId = 'pressureClassId';
      let dimensionsGrid;

      beforeEach(() => {
        dimensionsGrid = {
          dxGrid: {
            instance: {
              deselectAll: () => { },
            },
          },
        };
        component.dimensionsGrid = dimensionsGrid;
        component.dimensionPanel = null;

        hvacFacade.selectedPressureClassId$ = of(pressureClassId);
        hvacFacade.loadDimensions = (pressureClassId) => { };
        jest.spyOn(hvacFacade, 'loadDimensions').mockImplementation();
      });

      it('should call hvacFacade.loadDimensions with pressureClassId and shape', () => {
        component.ngOnInit();

        expect(hvacFacade.loadDimensions).toHaveBeenCalledTimes(1);
        expect(hvacFacade.loadDimensions).toHaveBeenCalledWith(pressureClassId);
      });

      it('should call deselectAll on dimensionsGrid.dxGrid.instance', fakeAsync(() => {
        const deselectSpy = jest.spyOn(component.dimensionsGrid.dxGrid.instance, 'deselectAll').mockImplementation(() => { return Promise.resolve(); });

        component.ngOnInit();
        tick();

        expect(deselectSpy).toHaveBeenCalled();
      }));

      it('should set toolbarItemDisabled$ to true', fakeAsync(() => {
        component.toolbarItemDisabled$.next(false);

        component.ngOnInit();
        tick();

        expect(component.toolbarItemDisabled$.value).toBeTruthy();
      }));

      it('should set focusedCell to null', fakeAsync(() => {
        component.focusedCell = 'test' as any;

        component.ngOnInit();
        tick();

        expect(component.focusedCell).toBeNull();
      }));

      it('should call dimensionPanel.closePanel if dimensionPanel is defined', () => {
        component.dimensionPanel = { closePanel() { } } as any;

        jest.spyOn(component.dimensionPanel, 'closePanel').mockImplementation();

        component.ngOnInit();

        expect(component.dimensionPanel.closePanel).toHaveBeenCalledTimes(1);
      });
    });

    describe('dimensions', () => {
      const dimensions: Dimension[] = [
        { id: 'dimensionId1', longSideDimension: 1, gaugeLabel: null, shape: Shape.Rectangular },
        { id: 'dimensionId2', longSideDimension: 2, gaugeLabel: 55, shape: Shape.Rectangular },
      ];

      it(`should set the grid's dataSource`, () => {
        hvacFacade.dimensions$ = of(dimensions);
        component.gridOptions.dataSource = null;

        component.ngOnInit();

        expect(component.gridOptions.dataSource).not.toBeNull();
      });

      it(`should set the gauge column's dataSource to the component's gauges object`, () => {
        hvacFacade.dimensions$ = of(dimensions);
        component.gridOptions.columns.find(column => column.name === 'gauge').lookup.dataSource = null;

        component.ngOnInit();

        expect(component.gridOptions.columns.find(column => column.name === 'gauge').lookup.dataSource).toEqual(component.gauges);
      });

      it(`should set the gridOptions.showColumnHeaders to false if dimensions list is empty`, () => {
        component.dimensionsGrid = { dxGrid: { showColumnHeaders: true } } as any;
        hvacFacade.dimensions$ = of([]);

        component.ngOnInit();

        expect(component.dimensionsGrid.dxGrid.showColumnHeaders).toBeFalsy();
      });

      it(`should set the gridOptions.showColumnHeaders to true if dimensions list is not empty`, () => {
        component.dimensionsGrid = { dxGrid: { showColumnHeaders: false } } as any;
        hvacFacade.dimensions$ = of(dimensions);

        component.ngOnInit();

        expect(component.dimensionsGrid.dxGrid.showColumnHeaders).toBeTruthy();
      });
    });
  });

  describe('gridToolbar', () => {
    it('should call deleteDimension if the delete button is clicked', () => {
      const deleteSpy = jest.spyOn(component, 'deleteDimension').mockImplementation();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.itemClicked({} as any);

      expect(deleteSpy).toHaveBeenCalledTimes(1);
    });

    it('should call dimensionPanel.openPanel if the add button is clicked', () => {
      component.dimensionPanel = { openPanel() { } } as any;
      const openSpy = jest.spyOn(component.dimensionPanel, 'openPanel').mockImplementation();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'addAction');
      item.itemClicked({} as any);

      expect(openSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteDimension', () => {
    describe('afterClosed$ is true', () => {
      const id = 'dimensionId1';
      const dimensions = [{ id }, { id: 'dimensionId2' }] as Dimension[];

      beforeEach(() => {
        const dialogService = TestBed.inject(MepDialogService);
        jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
        jest.spyOn(component, 'setSelectedDimensionId').mockImplementation();

        component.selectedDimensionId = id;
        component.gridOptions.dataSource = dimensions;
        component.dimensions = dimensions;
      });

      it('should call hvacFacade.deleteDimension with the dimensionId', () => {
        jest.spyOn(hvacFacade, 'deleteDimension').mockImplementation();
        component.deleteDimension();

        expect(hvacFacade.deleteDimension).toHaveBeenCalledTimes(1);
        expect(hvacFacade.deleteDimension).toHaveBeenCalledWith(id);
      });

      it('should call setSelectedDimensionId with null', () => {
        component.deleteDimension();

        expect(component.setSelectedDimensionId).toHaveBeenCalledTimes(1);
        expect(component.setSelectedDimensionId).toHaveBeenCalledWith(null);
      });

      it(`should immediately remove the dimension from the grid's dataSource`, () => {
        component.deleteDimension();

        expect(component.gridOptions.dataSource).not.toContain(id);
      });
    });

    describe('afterClosed$ is false', () => {
      beforeEach(() => {
        const dialogService = TestBed.inject(MepDialogService);
        jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(false) });
      });

      it('should not call hvacFacade.deleteDimension if afterClosed$ is false', () => {
        jest.spyOn(hvacFacade, 'deleteDimension').mockImplementation();
        component.deleteDimension();

        expect(hvacFacade.deleteDimension).not.toHaveBeenCalled();
      });
    });
  });

  describe('setSelectedDimensionId', () => {
    it('should set selectedDimensionId to the provided dimensionId', () => {
      const dimensionId = 'dimensionId';
      component.selectedDimensionId = null;

      component.setSelectedDimensionId(dimensionId);

      expect(component.selectedDimensionId).toEqual(dimensionId);
    });

    it('should set selectedDimensionId to null if no dimensionId is provided', () => {
      component.selectedDimensionId = 'dimensionId';

      component.setSelectedDimensionId(null);

      expect(component.selectedDimensionId).toBeNull();
    });

    it('should set toolbarItemDisabled$ to false if a dimensionId is provided', () => {
      const dimensionId = 'dimensionId';
      component.toolbarItemDisabled$.next(true);

      component.setSelectedDimensionId(dimensionId);

      expect(component.toolbarItemDisabled$.value).toEqual(false);
    });

    it('should set toolbarItemDisabled$ to true if no dimensionId is provided', () => {
      component.toolbarItemDisabled$.next(false);

      component.setSelectedDimensionId(null);

      expect(component.toolbarItemDisabled$.value).toEqual(true);
    });
  });

  describe('onSelectionChanged', () => {
    it(`should call setSelectedDimensionId with the selected row's dimensionId`, () => {
      const setSpy = jest.spyOn(component, 'setSelectedDimensionId').mockImplementation();
      const dimensionId = 'dimensionId';
      const dimension = { id: dimensionId, longSideDimension: 1, gaugeLabel: null, shape: Shape.Rectangular };
      const event = { selectedRowsData: [dimension] };

      component.onSelectionChanged(event);

      expect(setSpy).toHaveBeenCalledWith(dimensionId);
    });

    it('should call setSelectedDimensionId with null if no row is selected', () => {
      const setSpy = jest.spyOn(component, 'setSelectedDimensionId').mockImplementation();
      const event = { selectedRowsData: [] };

      component.onSelectionChanged(event);

      expect(setSpy).toHaveBeenCalledWith(null);
    });
  });

  describe('onFocusedCellChanged', () => {
    it('should set focusedCell to the newly focused cell', () => {
      component.focusedCell = null;
      const event = { rowIndex: 1, columnIndex: 1 };
      const expected = { row: 1, column: 1 };

      component.onFocusedCellChanged(event);

      expect(component.focusedCell).toEqual(expected);
    });
  });

  describe('onContentReady', () => {
    it('should call setFocusedCell if the dataSource is truthy and the data therein correlates to the selectedPressureClassId', () => {
      const pressureClassId = 'pressureClassId';
      component.selectedPressureClassId = pressureClassId;
      component.gridOptions.dataSource = [{ pressureClassId }] as any;
      const focusSpy = jest.spyOn(component, 'setFocusedCell').mockImplementation();

      component.onContentReady(null);

      expect(focusSpy).toHaveBeenCalled();
    });
  });

  describe('onSaved', () => {
    it('should not do anything if there are no changes', () => {
      component.dimensions = [];
      component.dimensionsGrid = { dxGrid: { instance: { getCellElement() { } } } } as any;
      const event = null;
      const findSpy = jest.spyOn(component.dimensions, 'find').mockReturnValueOnce(null);

      component.onSaved(event);

      expect(findSpy).not.toHaveBeenCalled();
    });

    it('should update dimension.gauge with the changes and call getCellElement if changes are present', () => {
      const id = 'dimensionId';
      const gaugeLabel = 16;
      const longSideDimension = 25;
      const event = { changes: [{ data: { gauges: gaugeLabel, id, longSideDimension } }] };
      component.dimensions = [{ id, gaugeLabel: '10' }] as any;
      component.dimensionsGrid = { dxGrid: { instance: { getCellElement() { }, deselectAll: () => { } } } } as any;

      component.onSaved(event);

      expect(component.dimensions[0].gaugeLabel).toEqual(gaugeLabel);
    });
  });

  describe('setFocusedCell', () => {
    beforeEach(() => {
      component.dimensionsGrid = { dxGrid: { instance: { getCellElement() { } } } } as any;
      jest.spyOn(component.dimensionsGrid.dxGrid.instance, 'getCellElement').mockImplementation((_, __) => {
        return { focus() { } } as any;
      });
    });

    it('should call getCellElement with the row and column of the focused cell if focusedCell.row is defined', () => {
      const focusedCell = { row: 0, column: 1 };
      component.focusedCell = focusedCell;

      component.setFocusedCell();

      expect(component.dimensionsGrid.dxGrid.instance.getCellElement).toHaveBeenCalledWith(focusedCell.row, focusedCell.column);
    });

    it('should not call getCellElement if focusedCell.row is undefined', () => {
      component.focusedCell = { row: undefined, column: 1 };

      component.setFocusedCell();

      expect(component.dimensionsGrid.dxGrid.instance.getCellElement).not.toHaveBeenCalled();
    });

    it('should not call getCellElement if focusedCell is not defined', () => {
      component.focusedCell = undefined;

      component.setFocusedCell();

      expect(component.dimensionsGrid.dxGrid.instance.getCellElement).not.toHaveBeenCalled();
    });
  });

  describe('onPanelOpened', () => {
    it('should emit openPanelEvent', () => {
      const emitSpy = jest.spyOn(component.openPanelEvent, 'emit').mockImplementation();

      component.onPanelOpened();

      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('onPanelClosed', () => {
    it('should emit closePanelEvent', () => {
      const emitSpy = jest.spyOn(component.closePanelEvent, 'emit').mockImplementation();

      component.onPanelClosed();

      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('onDimensionColumnDuplicateValidation', () => {
    [
      { event: { value: '1', data: { id: '1', shape: Shape.Round } }, expectedReturn: true },
      { event: { value: '1', data: { id: '2', shape: Shape.Rectangular } }, expectedReturn: true },
      { event: { value: '2', data: { id: '2', shape: Shape.Round } }, expectedReturn: true },
      { event: { value: 1, data: { id: '2', shape: Shape.Round } }, expectedReturn: false },
    ].forEach((scenario) => {
      it('return value should be as expected', () => {
        component.dimensions = [{ id: '1', gaugeLabel: 1, shape: Shape.Round, longSideDimension: 1 }];
        const returnValue = component.onDimensionColumnDuplicateValidation(scenario.event);

        expect(returnValue).toBe(scenario.expectedReturn);
      });
    });
  });

});
