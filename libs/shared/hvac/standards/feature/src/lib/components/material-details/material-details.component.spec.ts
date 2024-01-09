import { Gauge, UpdateGaugeRequest } from '@hcworkspace/shared/hvac/standards/model';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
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
    convertToSave() { return 4.0 },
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
  beforeEach(
    waitForAsync(() => {
      hvacFacade = MockService(HvacStandardsFacade);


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
        imports: [TranslocoTestingModule, TranslocoLocaleModule, DxTemplateModule, MaterialDetailsComponent, MepSpinnerDirectiveStub],
        providers: [
          {
            provide: UnitConversionService,
            useFactory: () => unitConversionServiceStub,
          },
          { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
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
      jest.spyOn(hvacFacade, 'setGauges').mockImplementation();
      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalsy();
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
    });

    it('should set isGaugesGridVisible to true on selectedMaterialId$ and gauges$', () => {
      const materialId = 'materialId';
      hvacFacade.selectedMaterialId$ = of(materialId);
      hvacFacade.gauges$ = of(gauges);
      jest.spyOn(hvacFacade, 'setGauges').mockImplementation();

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeTruthy();
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
    });

    it('should set isGaugesGridVisible to false on selectedMaterialId$ and empty gauges$', () => {
      const materialId = 'materialId';
      hvacFacade.selectedMaterialId$ = of(materialId);

      const gauges: Gauge[] = [];
      hvacFacade.gauges$ = of(gauges);
      jest.spyOn(hvacFacade, 'setGauges').mockImplementation();

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalsy();
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
    });

    it('should set isGaugesGridVisible to false on invalid selectedMaterialId$', () => {
      hvacFacade.selectedMaterialId$ = of(undefined);
      hvacFacade.gauges$ = of(gauges);
      jest.spyOn(hvacFacade, 'setGauges').mockImplementation();

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalsy();
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
    });

    it('should set isGaugesGridVisible to false on invalid gauges$', () => {
      hvacFacade.selectedMaterialId$ = of('materialId');
      const gaugesSubject$ = new BehaviorSubject(undefined);
      hvacFacade.gauges$ = gaugesSubject$;
      jest.spyOn(hvacFacade, 'setGauges').mockImplementation();

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalsy();
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
      gaugesSubject$.next(gauges);

      expect(component.isGaugesGridVisible$.value).toBeTruthy();
    });

    it('should use gridConfig to configure the gridOptions', () => {
      const gridConfigSpy = jest.spyOn(gridConfigStub, 'getGridOptions').mockReturnValue(mockGridOptions);
      component.ngOnInit();

      expect(gridConfigSpy).toHaveBeenCalled();
      expect(component.gridOptions).toEqual(mockGridOptions);
    });

    it('should define gridOptions.onSaved', () => {
      component.gridOptions.onSaved = null;
      jest.spyOn(component, 'onSaved').mockImplementation();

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
      const findSpy = jest.spyOn(component.gauges, 'find');

      component.onSaved(event);

      expect(findSpy).not.toHaveBeenCalled();
    });

    it('should update gauge with the changes', () => {
      const id = 'gaugeId';

      const event = { changes: [{ data: { weight: 16.001, id, cost: 12.0013 } }] };
      component.gauges = [{ id, weight: '10', cost: '12' }] as any;

      jest.spyOn(unitConversionServiceStub, 'convertToSave').mockReturnValue(5);
      jest.spyOn(hvacFacade, 'editGauge').mockImplementation();

      const expectedRequest: UpdateGaugeRequest = {
        label: undefined,
        cost: 5,
        weight: 5,
      };

      component.onSaved(event);

      expect(hvacFacade.editGauge).toHaveBeenCalledWith(id, expectedRequest);
    });
  });

});
