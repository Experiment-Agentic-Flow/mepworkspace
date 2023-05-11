import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { PressureClassesComponent } from './pressure-classes.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Dimension, Shape } from '@hcworkspace/shared/hvac/standards/model';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('PressureClassesComponent', () => {
  let component: PressureClassesComponent;
  let fixture: ComponentFixture<PressureClassesComponent>;
  let hvacFacade: HvacStandardsFacade;
  const shape = Shape.Rectangular;

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);
    spyOnAllFunctions(hvacFacade);
    hvacFacade.selectedPressureClassId$ = new Observable<string>();
    hvacFacade.dimensions$ = new Observable<Dimension[]>();

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: HvacStandardsFacade, useValue: hvacFacade },
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, SharedUserInterfaceMepCardModule],
      declarations: [PressureClassesComponent, MepSpinnerDirectiveStub],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PressureClassesComponent);
    component = fixture.componentInstance;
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
    });

    it('should call hvacFacade.loadDimensions with pressureClassId and shape', () => {
      const pressureClassId = 'pressureClassId';
      hvacFacade.selectedPressureClassId$ = of(pressureClassId);
      hvacFacade.loadDimensions = (pressureClassId, shape) => { };
      spyOn(hvacFacade, 'loadDimensions');

      component.ngOnInit();

      expect(hvacFacade.loadDimensions).toHaveBeenCalledTimes(1);
      expect(hvacFacade.loadDimensions).toHaveBeenCalledWith(pressureClassId, shape);
    });

    describe('dimensions', () => {
      const dimensions: Dimension[] = [
        { dimensionId: 'dimensionId1', dimension: 1, gauge: null, shape: Shape.Rectangular, pressureClassId: 'pressureClassId1' },
        { dimensionId: 'dimensionId2', dimension: 2, gauge: 55, shape: Shape.Rectangular, pressureClassId: 'pressureClassId1' },
      ];

      it(`should set the grid's dataSource`, () => {
        hvacFacade.dimensions$ = of(dimensions);
        component.gridOptions.dataSource = null;

        component.ngOnInit();

        expect(component.gridOptions.dataSource).not.toBeNull();
      });

      it(`should set the dimension's gauge to a default if one is not present`, () => {
        hvacFacade.dimensions$ = of(dimensions);

        component.ngOnInit();

        expect(component.dimensions[0].gauge).toEqual(0);
      });

      it(`should set the dimension's gauge to a default if it is out of range`, () => {
        hvacFacade.dimensions$ = of(dimensions);

        component.ngOnInit();

        expect(component.dimensions[1].gauge).toEqual(0);
      });

      it(`should set the gauge column's dataSource to the component's gauges object`, () => {
        hvacFacade.dimensions$ = of(dimensions);
        component.gridOptions.columns.find(column => column.name === 'gauge').lookup.dataSource = null;

        component.ngOnInit();

        expect(component.gridOptions.columns.find(column => column.name === 'gauge').lookup.dataSource).toEqual(component.gauges);
      });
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
    it('should set the spinner visibility to false and call setFocusedCell if the dataSource is truthy and the data therein correlates to the selectedPressureClassId', () => {
      component.isSpinnerVisible$.next(true);
      const pressureClassId = 'pressureClassId';
      component.selectedPressureClassId = pressureClassId;
      component.gridOptions.dataSource = [{pressureClassId}] as any;
      const spinnerSpy = spyOn(component.isSpinnerVisible$, 'next');
      const focusSpy = spyOn(component, 'setFocusedCell');

      component.onContentReady(null);

      expect(spinnerSpy).toHaveBeenCalledWith(false);
      expect(focusSpy).toHaveBeenCalled();
    });

    it('should not set the spinner visibility to false if the dataSource is falsy', () => {
      component.isSpinnerVisible$.next(true);
      component.gridOptions.dataSource = null;
      const spinnerSpy = spyOn(component.isSpinnerVisible$, 'next');

      component.onContentReady(null);

      expect(spinnerSpy).not.toHaveBeenCalled();
    });

    it('should not set the spinner visibility to false if the dataSource is truthy and the data therein does not correlate to the selectedPressureClassId', () => {
      component.isSpinnerVisible$.next(true);
      const pressureClassId = 'pressureClassId';
      component.selectedPressureClassId = 'invalidId';
      component.gridOptions.dataSource = [{pressureClassId}] as any;
      const spinnerSpy = spyOn(component.isSpinnerVisible$, 'next');

      component.onContentReady(null);

      expect(spinnerSpy).not.toHaveBeenCalledWith(false);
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
      const dimensionId = 'dimensionId';
      const gauge = 16;
      const event = { changes: [{ data: { gauges: gauge, dimensionId } }] };
      component.dimensions = [{ dimensionId, gauge: '10' }] as any;
      component.dimensionsGrid = { dxGrid: { instance: { getCellElement() { } } } } as any;

      component.onSaved(event);

      expect(component.dimensions[0].gauge).toEqual(gauge);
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

});
