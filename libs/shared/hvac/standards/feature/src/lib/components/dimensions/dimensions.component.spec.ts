import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { DimensionsComponent } from './dimensions.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Dimension, Shape } from '@hcworkspace/shared/hvac/standards/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { UnitConversionService } from '../../services/unit-conversion.service';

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
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToDisplay() { return 0.0 },
    convertToSave() { return 0.0 },
    getDisplayMinLongSideDimension() { return 25 },
    getDisplayMaxLongSideDimension() { return 9982 },
  };

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);
    spyOnAllFunctions(hvacFacade);
    hvacFacade.selectedPressureClassId$ = new Observable<string>();
    hvacFacade.dimensions$ = new Observable<Dimension[]>();

    TestBed.configureTestingModule({
      providers: [
        { provide: HvacStandardsFacade, useValue: hvacFacade },
        {
          provide: MepDialogService,
          useFactory: () => MockService(MepDialogService, { deleteConfirmation() { } } as any),
        },
        {
          provide: UnitConversionService,
          useFactory: () => unitConversionServiceStub,
        }
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }), 
        TranslocoLocaleModule, DimensionsComponent, MepSpinnerDirectiveStub
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DimensionsComponent);
    component = fixture.componentInstance;
    component.shape = Shape.Rectangular;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    describe('events', () => {
      it('should define gridOptions.onSaved', () => {
        component.gridOptions.onSaved = null;
        spyOn(component, 'onSaved');

        component.ngOnInit();
        component.gridOptions.onSaved(null);

        expect(component.gridOptions.onSaved).not.toBeNull();
        expect(component.onSaved).toHaveBeenCalledWith(null);
      });

      it('should define gridOptions.onFocusedCellChanged', () => {
        component.gridOptions.onFocusedCellChanged = null;
        spyOn(component, 'onFocusedCellChanged');

        component.ngOnInit();
        component.gridOptions.onFocusedCellChanged(null);

        expect(component.gridOptions.onFocusedCellChanged).not.toBeNull();
        expect(component.onFocusedCellChanged).toHaveBeenCalledWith(null);
      });

      it('should define gridOptions.onContentReady', () => {
        component.gridOptions.onContentReady = null;
        spyOn(component, 'onContentReady');

        component.ngOnInit();
        component.gridOptions.onContentReady(null);

        expect(component.gridOptions.onContentReady).not.toBeNull();
        expect(component.onContentReady).toHaveBeenCalledWith(null);
      });

      it('should define gridOptions.onSelectionChanged', () => {
        component.gridOptions.onSelectionChanged = null;
        spyOn(component, 'onSelectionChanged');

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
        spyOn(hvacFacade, 'loadDimensions');
      });

      it('should call hvacFacade.loadDimensions with pressureClassId and shape', () => {
        component.ngOnInit();

        expect(hvacFacade.loadDimensions).toHaveBeenCalledTimes(1);
        expect(hvacFacade.loadDimensions).toHaveBeenCalledWith(pressureClassId);
      });

      it('should call deselectAll on dimensionsGrid.dxGrid.instance', fakeAsync(() => {
        const deselectSpy = spyOn(component.dimensionsGrid.dxGrid.instance, 'deselectAll');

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

        spyOn(component.dimensionPanel, 'closePanel');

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

        expect(component.dimensionsGrid.dxGrid.showColumnHeaders).toBeFalse();
      });

      it(`should set the gridOptions.showColumnHeaders to true if dimensions list is not empty`, () => {
        component.dimensionsGrid = { dxGrid: { showColumnHeaders: false } } as any;
        hvacFacade.dimensions$ = of(dimensions);

        component.ngOnInit();

        expect(component.dimensionsGrid.dxGrid.showColumnHeaders).toBeTrue();
      });
    });
  });

  describe('gridToolbar', () => {
    it('should call deleteDimension if the delete button is clicked', () => {
      const deleteSpy = spyOn(component, 'deleteDimension');

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.itemClicked({} as any);

      expect(deleteSpy).toHaveBeenCalledTimes(1);
    });

    it('should call dimensionPanel.openPanel if the add button is clicked', () => {
      component.dimensionPanel = { openPanel() { } } as any;
      const openSpy = spyOn(component.dimensionPanel, 'openPanel');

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
        spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
        spyOn(component, 'setSelectedDimensionId');

        component.selectedDimensionId = id;
        component.gridOptions.dataSource = dimensions;
        component.dimensions = dimensions;
      });

      it('should call hvacFacade.deleteDimension with the dimensionId', () => {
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
        spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });
      });

      it('should not call hvacFacade.deleteDimension if afterClosed$ is false', () => {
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
      const setSpy = spyOn(component, 'setSelectedDimensionId');
      const dimensionId = 'dimensionId';
      const dimension = { id: dimensionId, longSideDimension: 1, gaugeLabel: null, shape: Shape.Rectangular };
      const event = { selectedRowsData: [dimension] };

      component.onSelectionChanged(event);

      expect(setSpy).toHaveBeenCalledWith(dimensionId);
    });

    it('should call setSelectedDimensionId with null if no row is selected', () => {
      const setSpy = spyOn(component, 'setSelectedDimensionId');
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
      const focusSpy = spyOn(component, 'setFocusedCell');

      component.onContentReady(null);

      expect(focusSpy).toHaveBeenCalled();
    });
  });

  describe('onSaved', () => {
    it('should not do anything if there are no changes', () => {
      component.dimensions = [];
      component.dimensionsGrid = { dxGrid: { instance: { getCellElement() { } } } } as any;
      const event = null;
      const findSpy = spyOn(component.dimensions, 'find');

      component.onSaved(event);

      expect(findSpy).not.toHaveBeenCalled();
    });

    it('should update dimension.gauge with the changes and call getCellElement if changes are present', () => {
      const id = 'dimensionId';
      const gaugeLabel = 16;
      const longSideDimension = 25;
      const event = { changes: [{ data: { gauges: gaugeLabel, id, longSideDimension } }] };
      component.dimensions = [{ id, gaugeLabel: '10' }] as any;
      component.dimensionsGrid = { dxGrid: { instance: { getCellElement() { } } } } as any;

      component.onSaved(event);

      expect(component.dimensions[0].gaugeLabel).toEqual(gaugeLabel);
    });
  });

  describe('setFocusedCell', () => {
    beforeEach(() => {
      component.dimensionsGrid = { dxGrid: { instance: { getCellElement() { } } } } as any;
      spyOn(component.dimensionsGrid.dxGrid.instance, 'getCellElement').and.callFake((_, __) => {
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
      const emitSpy = spyOn(component.openPanelEvent, 'emit');

      component.onPanelOpened();

      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('onPanelClosed', () => {
    it('should emit closePanelEvent', () => {
      const emitSpy = spyOn(component.closePanelEvent, 'emit');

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
