import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { MEPFormTemplateDirective, TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { CustomItemsTakeoffDetailFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import {
  ItemCatalogNumberComponent,
  ItemDescriptionComponent,
  ItemSizeComponent,
} from '@hcworkspace/shared/estimating/user-interface/content';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { CustomItemsTakeoffDetailComponent } from './custom-items-takeoff-detail.component';

describe('CustomItemsTakeoffDetailComponent', () => {
  let component: CustomItemsTakeoffDetailComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffDetailComponent>;
  let customItemsTakeoffDetailFacade: CustomItemsTakeoffDetailFacade;
  let coreTakeoffFacade: CoreTakeoffFacade;

  beforeEach(async () => {
    customItemsTakeoffDetailFacade = MockService(CustomItemsTakeoffDetailFacade);
    spyOnAllFunctions(customItemsTakeoffDetailFacade);
    customItemsTakeoffDetailFacade.contentSize$ = EMPTY;

    coreTakeoffFacade = MockService(CoreTakeoffFacade);
    spyOnAllFunctions(coreTakeoffFacade);
    coreTakeoffFacade.activeTakeoff$ = EMPTY;

    await TestBed.configureTestingModule({
      imports: [FormsModule, ReactiveFormsModule],
      declarations: [
        CustomItemsTakeoffDetailComponent,
        MockComponent(TakeoffMeasureComponent),
        MockComponent(ItemDescriptionComponent),
        MockComponent(ItemCatalogNumberComponent),
        MockComponent(ItemSizeComponent),
        MockDirective(MEPFormTemplateDirective),
      ],
      providers: [{ provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    TestBed.overrideProvider(CustomItemsTakeoffDetailFacade, { useFactory: () => customItemsTakeoffDetailFacade });
  });

  function initComponent() {
    fixture = TestBed.createComponent(CustomItemsTakeoffDetailComponent);
    component = fixture.componentInstance;
    component.takeoffForm = new FormGroup([]);
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should set the input takeoffForm', () => {
    const expectedForm = new FormGroup([]);
    initComponent();
    component.takeoffForm = expectedForm;
    fixture.detectChanges();

    const formDirective = fixture.debugElement.query(By.directive(FormGroupDirective)).injector.get(FormGroupDirective);

    expect(formDirective.form).toBe(expectedForm);
  });

  describe('catalogNumber', () => {
    it('should have catalog component configured', () => {
      initComponent();

      const catalogComponent = fixture.debugElement
        .query(By.directive(ItemCatalogNumberComponent))
        .injector.get(ItemCatalogNumberComponent);

      expect(catalogComponent).toBeTruthy();
    });

    it('should set catalogNumber with value from coreTakeoffFacade', () => {
      const takeoffDetail: ActiveTakeoff = {
        catalog: Catalog.Custom,
        catalogNumber: 'catalogNumber',
        description: 'itemDescription',
        itemId: 'itemId',
      } as ActiveTakeoff;
      coreTakeoffFacade.activeTakeoff$ = of(takeoffDetail);
      initComponent();

      expect(component.catalogNumber).toEqual('catalogNumber');
    });
  });

  describe('size', () => {
    it('should set size value from customItemsTakeoffFacade.contentSize$', () => {
      customItemsTakeoffDetailFacade.contentSize$ = of('1x2x3');
      initComponent();

      const sizeComponent = fixture.debugElement.query(By.directive(ItemSizeComponent));

      expect(sizeComponent.attributes['formControlName']).toEqual('size');
      expect(component.takeoffForm.controls.size.value).toBe('1x2x3');
    });
  });

  describe('description', () => {
    it('should set description value from customItemsTakeoffFacade.activeTakeoff$', () => {
      const takeoffDetail: ActiveTakeoff = {
        catalog: Catalog.Custom,
        catalogNumber: 'catalogNumber',
        description: 'itemDescription',
        itemId: 'itemId',
      } as ActiveTakeoff;
      coreTakeoffFacade.activeTakeoff$ = of(takeoffDetail);
      initComponent();

      const descriptionComponent = fixture.debugElement.query(By.directive(ItemDescriptionComponent));

      expect(descriptionComponent.attributes['formControlName']).toEqual('description');
      expect(component.takeoffForm.controls.description.value).toBe('itemDescription');
    });
  });

  describe('measure', () => {
    it('should inject takeoffForm to TakeoffMeasureComponent', () => {
      initComponent();

      const measureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(measureComponent.takeoffForm).toEqual(component.takeoffForm);
    });
  });
});
