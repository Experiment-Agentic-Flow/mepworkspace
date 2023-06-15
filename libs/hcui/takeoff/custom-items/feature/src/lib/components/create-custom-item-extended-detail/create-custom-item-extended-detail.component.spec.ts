import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateCustomItemExtendedDetailComponent } from './create-custom-item-extended-detail.component';
import { MockComponent, MockService } from 'ng-mocks';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ItemSizeComponent } from 'libs/shared/estimating/user-interface/content/src/lib/components/item-size/item-size.component';
import { Store, StoreModule } from '@ngrx/store';

describe('CreateCustomItemExtendedDetailComponent', () => {
  let component: CreateCustomItemExtendedDetailComponent;
  let fixture: ComponentFixture<CreateCustomItemExtendedDetailComponent>;
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;

  beforeEach(async () => {
    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);
    spyOnAllFunctions(customItemsTakeoffFacade);

    await TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), FormsModule, ReactiveFormsModule],
      declarations: [CreateCustomItemExtendedDetailComponent, MockComponent(ItemSizeComponent),],
      providers: [
        { provide: CustomItemsTakeoffFacade, useFactory: () => customItemsTakeoffFacade },
        Store,

      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(CreateCustomItemExtendedDetailComponent);
    component = fixture.componentInstance;
    component.takeoffForm = new FormGroup([]);
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should set the extended detail formGroup to the inputted takeoff form', () => {
    const expectedForm = new FormGroup([]);
    initComponent();
    component.takeoffForm = expectedForm;
    fixture.detectChanges();

    const formDirective = fixture.debugElement.query(By.directive(FormGroupDirective)).injector.get(FormGroupDirective);

    expect(formDirective.form).toBe(expectedForm);
  });

  describe('setupTakeoffForm', () => {
    it('should add sizeDimensions as control to the takeoffForm', () => {
      initComponent();

      const itemSizeComponent = fixture.debugElement.query(By.directive(ItemSizeComponent));

      expect(itemSizeComponent.attributes['formControlName']).toEqual('sizeDimensions');
    });

    it('should configure the sizeDimensions as editable', () => {
      initComponent();
      const itemSizeComponent = fixture.debugElement
        .query(By.directive(ItemSizeComponent))
        .injector.get(ItemSizeComponent);

      expect(itemSizeComponent.isEditable).toBeTrue();
    });

  });

  describe('updateTakeoffOnFormChange', () => {
    it('should update state when size dimensions are changed', () => {
      initComponent();
      const sizeDimensions = ['1','a','1/2'];
      component.takeoffForm.controls.sizeDimensions.setValue(sizeDimensions);

      expect(customItemsTakeoffFacade.updateSizeDimensions).toHaveBeenCalledWith(sizeDimensions);
    });
  });
});
