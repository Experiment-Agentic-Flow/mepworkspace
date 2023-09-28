import { Gauge } from '@hcworkspace/shared/hvac/standards/model';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { MaterialDetailsComponent } from './material-details.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { GaugesGridConfig } from './configuration/gauges-grid-config';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { UnitConversionService } from '../../services/unit-conversion.service';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('MaterialDetailsComponent', () => {
  let component: MaterialDetailsComponent;
  let fixture: ComponentFixture<MaterialDetailsComponent>;
  let hvacFacade: HvacStandardsFacade;
  let gridConfigStub: GaugesGridConfig;

  const mockGridOptions: MEPGridOptions = {
    columns: null,
    editing: {
      mode: 'cell'
    },
    wordWrapEnabled: true,
    height: '100%',
    width: '100%',
    scrolling: {
      showScrollbar: 'onHover'
    },
    dataSource: null,
    showBorders: false,
    hoverStateEnabled: false,
    showColumnLines: true,
    showRowLines: true
  };

  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToDisplay() { return 0.0 },
    convertToSave() { return 0.0 },
  };
  beforeEach(
    waitForAsync(() => {
      hvacFacade = MockService(HvacStandardsFacade);
      spyOnAllFunctions(hvacFacade);
      hvacFacade.selectedMaterialId$ = new Observable<string>();
      hvacFacade.gauges$ = new Observable<Gauge[]>();

      gridConfigStub = MockService(GaugesGridConfig, {
        getGridOptions: () => {
          return mockGridOptions;
        },
      });

      // GaugeGridConfig is configured as a component provider, so we have to override it in a different way
      TestBed.overrideComponent(
        MaterialDetailsComponent,
        {
          set: {
            providers: [{
              provide: UnitConversionService,
              useFactory: () => unitConversionServiceStub,
            }, {
              provide: GaugesGridConfig,
              useValue: gridConfigStub
            }]
          }
        }
      );
      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, TranslocoLocaleModule, DxTemplateModule],
        declarations: [MaterialDetailsComponent, MepSpinnerDirectiveStub],
        providers: [
          {
            provide: UnitConversionService,
            useFactory: () => unitConversionServiceStub,
          },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: HvacStandardsFacade, useValue: hvacFacade },
        ],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      }).compileComponents();

      fixture = TestBed.createComponent(MaterialDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {


    const gauges: Gauge[] = [
      { 'id': 'gauge2Id', 'label': 6, 'cost': 2.00, 'weight': 2.00, },
      { 'id': 'gauge1Id', 'label': 2, 'cost': 1.00, 'weight': 1.00, },
      { 'id': 'gauge2Id', 'label': 4, 'cost': 2.00, 'weight': 2.00, },
    ];

    it('should set isGaugesGridVisible to false on selectedMaterialId$', () => {
      const materialId = 'materialId';
      hvacFacade.selectedMaterialId$ = of(materialId);
      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalse();
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
    });

    it('should set isGaugesGridVisible to true on selectedMaterialId$ and gauges$', () => {
      const materialId = 'materialId';
      hvacFacade.selectedMaterialId$ = of(materialId);
      hvacFacade.gauges$ = of(gauges);

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeTrue();
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
    });

    it('should set isGaugesGridVisible to false on selectedMaterialId$ and empty gauges$', () => {
      const materialId = 'materialId';
      hvacFacade.selectedMaterialId$ = of(materialId);

      const gauges: Gauge[] = [];
      hvacFacade.gauges$ = of(gauges);

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalse();
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
    });

    it('should set isGaugesGridVisible to false on invalid selectedMaterialId$', () => {
      hvacFacade.selectedMaterialId$ = of(undefined);
      hvacFacade.gauges$ = of(gauges);

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalse();
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
    });

    it('should set isGaugesGridVisible to false on invalid gauges$', () => {
      hvacFacade.selectedMaterialId$ = of('materialId');
      const gaugesSubject$ = new BehaviorSubject(undefined);
      hvacFacade.gauges$ = gaugesSubject$;

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalse();
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
      gaugesSubject$.next(gauges);

      expect(component.isGaugesGridVisible$.value).toBeTrue();
    });

    it('should use gridConfig to configure the gridOptions', () => {
      const gridConfigSpy = spyOn(gridConfigStub, 'getGridOptions').and.returnValue(mockGridOptions);
      component.ngOnInit();

      expect(gridConfigSpy).toHaveBeenCalled();
      expect(component.gridOptions).toEqual(mockGridOptions);
    });

    it('should define gridOptions.onSaved', () => {
      component.gridOptions.onSaved = null;
      spyOn(component, 'onSaved');

      component.ngOnInit();
      component.gridOptions.onSaved(null);

      expect(component.gridOptions.onSaved).not.toBeNull();
      expect(component.onSaved).toHaveBeenCalledWith(null);
    });

  });

  describe('onSaved', () => {
    it('should not do anything if there are no changes', () => {
      component.gauges = [];
      const event = null;
      const findSpy = spyOn(component.gauges, 'find');

      component.onSaved(event);

      expect(findSpy).not.toHaveBeenCalled();
    });

    it('should update gauge.weight with the changes', () => {
      const id = 'guageId';
      const weight = 16.001;

      const event = { changes: [{ data: { weight: weight, id } }] };
      component.gauges = [{ id, weight: '10' }] as any;

      component.onSaved(event);

      expect(component.gauges[0].weight).toEqual(weight);
    });

    it('should update gauge.cost with the changes ', () => {
      const id = 'guageId';
      const cost = 1.001;

      const event = { changes: [{ data: { cost: cost, id } }] };
      component.gauges = [{ id, cost: '10' }] as any;

      component.onSaved(event);

      expect(component.gauges[0].cost).toEqual(cost);
    });

  });

});
