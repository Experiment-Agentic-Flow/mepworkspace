import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import {
  ItemCatalogNumberComponent,
  ItemDescriptionComponent,
} from '@hcworkspace/shared/estimating/user-interface/content';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
import { CreateCustomItemDetailComponent } from './create-custom-item-detail.component';
import { TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/shared/feature';

describe('CreateCustomItemDetailComponent', () => {
  let component: CreateCustomItemDetailComponent;
  let fixture: ComponentFixture<CreateCustomItemDetailComponent>;
  let sharedTakeoffFacade: SharedTakeoffFacade;

  beforeEach(async () => {
    sharedTakeoffFacade = MockService(SharedTakeoffFacade);
    spyOnAllFunctions(sharedTakeoffFacade);
    sharedTakeoffFacade.activeTakeoff$ = of({ description: '', catalogNumber: '' } as ActiveTakeoff);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({}), FormsModule, ReactiveFormsModule],
      declarations: [
        CreateCustomItemDetailComponent,
        MockComponent(ItemDescriptionComponent),
        MockComponent(ItemCatalogNumberComponent),
        MockComponent(TakeoffMeasureComponent),
      ],
      providers: [
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        Store,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateCustomItemDetailComponent);
    component = fixture.componentInstance;
    component.takeoffForm = new FormGroup([]);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the detail formGroup to the inputted takeoff form', () => {
    const expectedForm = new FormGroup([]);
    fixture.componentInstance.takeoffForm = expectedForm;
    fixture.detectChanges();

    const formDirective = fixture.debugElement.query(By.directive(FormGroupDirective)).injector.get(FormGroupDirective);

    expect(formDirective.form).toBe(expectedForm);
  });

  describe('description', () => {
    it('should populate the description when takeoff exists', () => {
      const expectedDescription = 'item-description';
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      sharedTakeoffFacade.activeTakeoff$ = of({ description: expectedDescription } as any);

      fixture = TestBed.createComponent(CreateCustomItemDetailComponent);
      component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      fixture.detectChanges();

      const descriptionComponent = fixture.debugElement.query(By.directive(ItemDescriptionComponent));

      expect(descriptionComponent.attributes['formControlName']).toEqual('description');
      expect(fixture.componentInstance.takeoffForm.controls.description.value).toBe(expectedDescription);
    });

    it('should configure the description to be multiline', () => {
      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isMultiLine).toBeTrue();
    });

    it('should configure the description as required', () => {
      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isRequired).toBeTrue();
    });

    it('should configure the description as editable', () => {
      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isEditable).toBeTrue();
    });

    it('should update state when description is changed', () => {
      const description = 'desc-a';
      fixture.componentInstance.takeoffForm.controls.description.setValue(description, { emitEvent: true });

      expect(sharedTakeoffFacade.updateTakeoffDescription).toHaveBeenCalledWith(description);
    });
  });

  describe('takeoff catalog number', () => {
    it('should populate the catalogNumber when takeoff exists', () => {
      const expectedCatalogNumber = 'catalogNumber';
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      sharedTakeoffFacade.activeTakeoff$ = of({ catalogNumber: expectedCatalogNumber } as any);

      fixture = TestBed.createComponent(CreateCustomItemDetailComponent);
      component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      fixture.detectChanges();

      const catalogNumberComponent = fixture.debugElement.query(By.directive(ItemCatalogNumberComponent));

      expect(catalogNumberComponent.attributes['formControlName']).toEqual('catalogNumber');
      expect(fixture.componentInstance.takeoffForm.controls.catalogNumber.value).toBe(expectedCatalogNumber);
    });

    it('should configure the catalog number as editable', () => {
      const catalogNumberComponent = fixture.debugElement
        .query(By.directive(ItemCatalogNumberComponent))
        .injector.get(ItemCatalogNumberComponent);

      expect(catalogNumberComponent.isEditable).toBeTrue();
    });

    it('should update state when catalog number is changed', () => {
      const catalogNumber = '1234';
      fixture.componentInstance.takeoffForm.controls.catalogNumber.setValue(catalogNumber, { emitEvent: true });

      expect(sharedTakeoffFacade.updateTakeoffCatalogNumber).toHaveBeenCalledWith(catalogNumber);
    });
  });

  it('should unsubcribe takeoff data subscription', () => {
    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    const takeoffSubject = new Subject<any>();
    sharedTakeoffFacade.activeTakeoff$ = takeoffSubject.asObservable();
    fixture.destroy();

    expect(takeoffSubject.observers.length).toEqual(0);
  });

  describe('takeoff measure', () => {
    it('should configure minLengthValue for the measure', () => {
      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);
      
      expect(takeoffMeasureComponent.minLengthValue).toBe(0.01);
    });

    it('should configure minCountValue for the measure', () => {
      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);
      
      expect(takeoffMeasureComponent.minCountValue).toBe(1);
    });
  });
});
