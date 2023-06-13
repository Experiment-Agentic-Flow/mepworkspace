import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { ItemTypeComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
import { CreateCustomItemExtendedDetailComponent } from './create-custom-item-extended-detail.component';

describe('CreateCustomItemExtendedDetailComponent', () => {
  let component: CreateCustomItemExtendedDetailComponent;
  let fixture: ComponentFixture<CreateCustomItemExtendedDetailComponent>;
  let sharedTakeoffFacade: SharedTakeoffFacade;

  beforeEach(async () => {
    sharedTakeoffFacade = MockService(SharedTakeoffFacade);
    spyOnAllFunctions(sharedTakeoffFacade);
    sharedTakeoffFacade.activeTakeoff$ = of({ description: '', catalogNumber: '' } as ActiveTakeoff);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({}), FormsModule, ReactiveFormsModule],
      declarations: [CreateCustomItemExtendedDetailComponent, MockComponent(ItemTypeComponent)],
      providers: [
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        Store,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateCustomItemExtendedDetailComponent);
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

  describe('takeoff item type', () => {
    it('should populate the item type when takeoff exists', () => {
      const expectedItemType = 'itemType';
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      sharedTakeoffFacade.activeTakeoff$ = of({ itemType: expectedItemType } as any);

      fixture = TestBed.createComponent(CreateCustomItemExtendedDetailComponent);
      component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      fixture.detectChanges();

      const itemTypeComponent = fixture.debugElement.query(By.directive(ItemTypeComponent));

      expect(itemTypeComponent.attributes['formControlName']).toEqual('itemType');
      expect(fixture.componentInstance.takeoffForm.controls.itemType.value).toBe(expectedItemType);
    });

    it('should configure the itemType as editable', () => {
      const catalogNumberComponent = fixture.debugElement
        .query(By.directive(ItemTypeComponent))
        .injector.get(ItemTypeComponent);

      expect(catalogNumberComponent.isEditable).toBeTrue();
    });

    it('should update state when item type is changed', () => {
      const itemType = '1234';
      fixture.componentInstance.takeoffForm.controls.itemType.setValue(itemType, { emitEvent: true });

      expect(sharedTakeoffFacade.updateTakeoffItemType).toHaveBeenCalledWith(itemType);
    });
  });

  it('should unsubcribe takeoff data subscription', () => {
    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    const takeoffSubject = new Subject<any>();
    sharedTakeoffFacade.activeTakeoff$ = takeoffSubject.asObservable();
    fixture.destroy();

    expect(takeoffSubject.observers.length).toEqual(0);
  });
});
