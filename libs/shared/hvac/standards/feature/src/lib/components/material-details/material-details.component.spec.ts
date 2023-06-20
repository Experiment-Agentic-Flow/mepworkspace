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

  const mockGridOptions : MEPGridOptions = {
    columns: null,
    editing: {
      mode: 'cell'
    },
    wordWrapEnabled: true,
    height: '100%',
    width: '100%',
    scrolling : {
      showScrollbar : 'onHover'
    },
    dataSource : null,
    showBorders : false,
    hoverStateEnabled : false,
    showColumnLines : true,
    showRowLines : true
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
    const gauges : Gauge[] = [
      { 'gaugeId': 'gauge1Id', 'materialId': 'materialId', 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
      { 'gaugeId': 'gauge2Id', 'materialId': 'materialId', 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
    ];

    it('should set isGaugesGridVisible to false and isSpinnerVisible to true on selectedMaterialId$', () => {
      const materialId = 'materialId';
      hvacFacade.selectedMaterialId$ = of(materialId);

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalse();
      expect(component.isSpinnerVisible).toBeTrue();
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
    });

    it('should set isGaugesGridVisible to true and isSpinnerVisible to false on selectedMaterialId$ and gauges$', () => {
      const materialId = 'materialId';
      hvacFacade.selectedMaterialId$ = of(materialId);

      hvacFacade.gauges$ = of(gauges);

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeTrue();
      expect(component.isSpinnerVisible).toBeFalse();      
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
    });

    it('should set isGaugesGridVisible to false and isSpinnerVisible to false on selectedMaterialId$ and empty gauges$', () => {
      const materialId = 'materialId';
      hvacFacade.selectedMaterialId$ = of(materialId);

      const gauges : Gauge[] = [];
      hvacFacade.gauges$ = of(gauges);

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalse();
      expect(component.isSpinnerVisible).toBeFalse();
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
    });

    it('should set isGaugesGridVisible to false and isSpinnerVisible to false on invalid selectedMaterialId$', () => {
      hvacFacade.selectedMaterialId$ = of(undefined);
      hvacFacade.gauges$ = of(gauges);

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalse();
      expect(component.isSpinnerVisible).toBeFalse();
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
    });

    it('should set isGaugesGridVisible to false and isSpinnerVisible to true on invalid gauges$', () => {
      hvacFacade.selectedMaterialId$ = of('materialId');
      const gaugesSubject$ = new BehaviorSubject(undefined);
      hvacFacade.gauges$ = gaugesSubject$;

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalse();
      expect(component.isSpinnerVisible).toBeTrue();
      expect(hvacFacade.setGauges).toHaveBeenCalledWith(undefined);
      gaugesSubject$.next(gauges);

      expect(component.isGaugesGridVisible$.value).toBeTrue();
      expect(component.isSpinnerVisible).toBeFalse();
    });

    it('should use gridConfig to configure the gridOptions', () => {
      const gridConfigSpy = spyOn(gridConfigStub, 'getGridOptions').and.returnValue(mockGridOptions);

      component.ngOnInit();

      expect(gridConfigSpy).toHaveBeenCalled();
      expect(component.gridOptions).toEqual(mockGridOptions);
    });
  });
});
