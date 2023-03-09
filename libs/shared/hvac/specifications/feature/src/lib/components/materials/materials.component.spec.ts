import { Metal } from '@hcworkspace/shared/hvac/specifications/model';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacSpecificationsFacade } from '@hcworkspace/shared/hvac/specifications/data-access';
import { MaterialsComponent } from './materials.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('MaterialsComponent', () => {
  let component: MaterialsComponent;
  let fixture: ComponentFixture<MaterialsComponent>;
  let hvacFacade: HvacSpecificationsFacade;

  beforeEach(async(() => {
    hvacFacade = MockService(HvacSpecificationsFacade);
    spyOnAllFunctions(hvacFacade);
    hvacFacade.selectedShopId$ = new Observable<string>();
    hvacFacade.selectedMaterialId$ = new Observable<string>();
    hvacFacade.metals$ = new Observable<Metal[]>();

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: HvacSpecificationsFacade, useValue: hvacFacade },
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, SharedUserInterfaceMepCardModule],
      declarations: [MaterialsComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MaterialsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call hvacSpecificationsFacade.loadMetals with shopId', () => {
      const testShopId = 'shopId';
      hvacFacade.selectedShopId$ = of(testShopId);
      hvacFacade.loadMetals = (shopId) => {};
      spyOn(hvacFacade, 'loadMetals');

      component.ngOnInit();

      expect(hvacFacade.loadMetals).toHaveBeenCalledTimes(1);
      expect(hvacFacade.loadMetals).toHaveBeenCalledWith(testShopId);
    });

    it('should call setToolbarItems once', () => {
      const toolbarSpy = spyOn(component, 'setToolbarItems');

      component.ngOnInit();

      expect(toolbarSpy).toHaveBeenCalledTimes(1);
    });

    it('should set dataSource to data from hvacSpecificationsFacade.metals$', () => {
      const testValue = [{ metalId: 'testId', name: 'testName' }] as Metal[];
      hvacFacade.metals$ = of(testValue);
      component.ngOnInit();

      expect(component.dataSource).toBe(testValue);
    });
  });
});
