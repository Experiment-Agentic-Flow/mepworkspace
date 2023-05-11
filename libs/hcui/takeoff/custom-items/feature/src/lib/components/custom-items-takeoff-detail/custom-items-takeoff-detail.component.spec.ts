import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import {
  ItemCatalogNumberComponent,
  ItemDescriptionComponent,
} from '@hcworkspace/shared/estimating/user-interface/content';
import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';
import { ItemSizeComponent } from 'libs/shared/estimating/user-interface/content/src/lib/components/item-size/item-size.component';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { CustomItemsTakeoffDetailComponent } from './custom-items-takeoff-detail.component';

describe('CustomItemsTakeoffDetailComponent', () => {
  let component: CustomItemsTakeoffDetailComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffDetailComponent>;
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;
  let sharedTakeoffFacade: SharedTakeoffFacade;

  beforeEach(waitForAsync(() => {
    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);
    spyOnAllFunctions(customItemsTakeoffFacade);
    customItemsTakeoffFacade.contentSize$ = EMPTY;

    sharedTakeoffFacade = MockService(SharedTakeoffFacade);
    spyOnAllFunctions(sharedTakeoffFacade);
    sharedTakeoffFacade.activeTakeoff$ = EMPTY;

    TestBed.configureTestingModule({
      imports: [FormsModule, ReactiveFormsModule],
      declarations: [
        CustomItemsTakeoffDetailComponent,
        MockComponent(TakeoffMeasureComponent),
        MockComponent(ItemDescriptionComponent),
        MockComponent(ItemCatalogNumberComponent),
        MockComponent(ItemSizeComponent),
        MockDirective(MEPFormTemplateDirective),
      ],
      providers: [
        { provide: CustomItemsTakeoffFacade, useValue: customItemsTakeoffFacade },
        { provide: SharedTakeoffFacade, useValue: sharedTakeoffFacade },
      ],
    }).compileComponents();
  }));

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

    it('should set catalogNumber with value from sharedTakeoffFacade', () => {
      const takeoffDetail: ActiveTakeoff = {
        catalog: Catalog.Custom,
        catalogNumber: 'catalogNumber',
        description: 'itemDescription',
        itemId: 'itemId',
      } as ActiveTakeoff;
      sharedTakeoffFacade.activeTakeoff$ = of(takeoffDetail);
      initComponent();

      expect(component.catalogNumber).toEqual('catalogNumber');
    });
  });

  describe('size', () => {
    it('should configure size to be readonly', () => {
      initComponent();

      const sizeComponent = fixture.debugElement.query(By.directive(ItemSizeComponent)).injector.get(ItemSizeComponent);

      expect(sizeComponent.isEditable).toBeFalse();
    });

    it('should set size value from customItemsTakeoffFacade.contentSize$', () => {
      customItemsTakeoffFacade.contentSize$ = of('1x2x3');
      initComponent();

      const sizeComponent = fixture.debugElement.query(By.directive(ItemSizeComponent));

      expect(sizeComponent.attributes['formControlName']).toEqual('size');
      expect(component.takeoffForm.controls.size.value).toBe('1x2x3');
    });
  });

  describe('description', () => {
    it('should configure description to be readonly', () => {
      initComponent();

      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isEditable).toBeFalse();
    });

    it('should set description value from customItemsTakeoffFacade.activeTakeoff$', () => {
      const takeoffDetail: ActiveTakeoff = {
        catalog: Catalog.Custom,
        catalogNumber: 'catalogNumber',
        description: 'itemDescription',
        itemId: 'itemId',
      } as ActiveTakeoff;
      sharedTakeoffFacade.activeTakeoff$ = of(takeoffDetail);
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
