import { Gauge } from '@hcworkspace/shared/hvac/specifications/model';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacSpecificationsFacade } from '@hcworkspace/shared/hvac/specifications/data-access';
import { MaterialDetailsComponent } from './material-details.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { GaugesGridConfig } from './configuration/gauges-grid-config';
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('MaterialDetailsComponent', () => {
  let component: MaterialDetailsComponent;
  let fixture: ComponentFixture<MaterialDetailsComponent>;
  let hvacFacade: HvacSpecificationsFacade;
  let gridConfig: GaugesGridConfig;
  let mepGridOptions: MEPGridOptions = defaultMEPGridOptions;

  beforeEach(async(() => {
    hvacFacade = MockService(HvacSpecificationsFacade);
    spyOnAllFunctions(hvacFacade);
    hvacFacade.selectedMaterialId$ = new Observable<string>();
    hvacFacade.gauges$ = new Observable<Gauge[]>();

    gridConfig = MockService(GaugesGridConfig);
    const gauges : Gauge[] = [
      { 'gaugeId': 'gauge1Id', 'metalId': 'metalId', 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
      { 'gaugeId': 'gauge2Id', 'metalId': 'metalId', 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
    ];
    mepGridOptions.dataSource = gauges;
    gridConfig.getGridOptions = () => mepGridOptions; //TODO - doesn't work as expected

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: HvacSpecificationsFacade, useValue: hvacFacade },
        { provide: GaugesGridConfig, useValue: gridConfig },
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, DxTemplateModule],
      declarations: [MaterialDetailsComponent, MepSpinnerDirectiveStub],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MaterialDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set isGaugesGridVisible to false and isSpinnerVisible to true on selectedMaterialId$', () => {
      const metalId = 'metalId';
      hvacFacade.selectedMaterialId$ = of(metalId);

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalse();
      expect(component.isSpinnerVisible).toBeTrue();
    });

    it('should set isGaugesGridVisible to true and isSpinnerVisible to false on selectedMaterialId$ and gauges$', () => {
      const metalId = 'metalId';
      hvacFacade.selectedMaterialId$ = of(metalId);

      const gauges : Gauge[] = [
        { 'gaugeId': 'gauge1Id', 'metalId': 'metalId', 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
        { 'gaugeId': 'gauge2Id', 'metalId': 'metalId', 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
      ];
      hvacFacade.gauges$ = of(gauges);

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeTrue();
      expect(component.isSpinnerVisible).toBeFalse();
    });

    it('should set isGaugesGridVisible to false and isSpinnerVisible to true on selectedMaterialId$ and empty gauges$', () => {
      const metalId = 'metalId';
      hvacFacade.selectedMaterialId$ = of(metalId);

      const gauges : Gauge[] = [];
      hvacFacade.gauges$ = of(gauges);

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalse();
      expect(component.isSpinnerVisible).toBeTrue();
    });

    it('should set isGaugesGridVisible to false and isSpinnerVisible to true on invalid selectedMaterialId$', () => {
      hvacFacade.selectedMaterialId$ = of(undefined);

      const gauges : Gauge[] = [
        { 'gaugeId': 'gauge1Id', 'metalId': 'metalId', 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
        { 'gaugeId': 'gauge2Id', 'metalId': 'metalId', 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
      ];
      hvacFacade.gauges$ = of(gauges);

      component.ngOnInit();

      expect(component.isGaugesGridVisible$.value).toBeFalse();
      expect(component.isSpinnerVisible).toBeTrue();
    });
  });
});
