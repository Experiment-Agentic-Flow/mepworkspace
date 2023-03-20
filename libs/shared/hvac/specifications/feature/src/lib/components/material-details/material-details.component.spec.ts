import { Gauge } from '@hcworkspace/shared/hvac/specifications/model';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DxPopupTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacSpecificationsFacade } from '@hcworkspace/shared/hvac/specifications/data-access';
import { MaterialDetailsComponent } from './material-details.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('MaterialDetailsComponent', () => {
  let component: MaterialDetailsComponent;
  let fixture: ComponentFixture<MaterialDetailsComponent>;
  let hvacFacade: HvacSpecificationsFacade;

  beforeEach(async(() => {
    hvacFacade = MockService(HvacSpecificationsFacade);
    spyOnAllFunctions(hvacFacade);
    hvacFacade.selectedMaterialId$ = new Observable<string>();
    hvacFacade.gauges$ = new Observable<Gauge[]>();

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: HvacSpecificationsFacade, useValue: hvacFacade },
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, SharedUserInterfaceMepCardModule, DxTemplateModule],
      declarations: [MaterialDetailsComponent, MepSpinnerDirectiveStub, DxPopupTestDoubleComponent],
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

  // describe('ngOnInit', () => {
  //   it('should call hvacSpecificationsFacade.setSelectedMaterial with undefined', () => {
  //     const metalId = 'metalId';
  //     hvacFacade.selectedMaterialId$ = of(metalId);
  //     hvacFacade.setSelectedMaterial = (metalId) => { };
  //     spyOn(hvacFacade, 'setSelectedMaterial');

  //     component.ngOnInit();

  //     expect(hvacFacade.setSelectedMaterial).toHaveBeenCalledTimes(1);
  //     expect(hvacFacade.setSelectedMaterial).toHaveBeenCalledWith(undefined);
  //   });

  //   it('should call hvacSpecificationsFacade.loadMetals with shopId', () => {
  //     const testShopId = 'shopId';
  //     hvacFacade.selectedShopId$ = of(testShopId);
  //     hvacFacade.loadMetals = (shopId) => { };
  //     spyOn(hvacFacade, 'loadMetals');

  //     component.ngOnInit();

  //     expect(hvacFacade.loadMetals).toHaveBeenCalledTimes(1);
  //     expect(hvacFacade.loadMetals).toHaveBeenCalledWith(testShopId);
  //   });

  //   it('should set dataSource to data from hvacSpecificationsFacade.gauges$', () => {
  //     const testValue = [{ gaugeId: 'testId', gaugeNumber: 'testNumber' }] as Gauge[];
  //     hvacFacade.selectedMaterialId$ = of(null);
  //     hvacFacade.gauges$ = of(testValue);

  //     component.ngOnInit();

  //     //expect(component.data).toBe(testValue); TODO
  //   });
  // });
});
