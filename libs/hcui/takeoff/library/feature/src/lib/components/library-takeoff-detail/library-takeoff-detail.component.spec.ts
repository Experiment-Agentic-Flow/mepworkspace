import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { LibraryTakeoffDetailFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import {
  ItemCatalogNumberComponent,
  ItemDescriptionComponent,
} from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { ItemSizeComponent } from 'libs/shared/estimating/user-interface/content/src/lib/components/item-size/item-size.component';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { LibraryTakeoffDetailComponent } from './library-takeoff-detail.component';

describe('LibraryTakeoffDetailComponent', () => {
  beforeEach(waitForAsync(() => {
    const sharedTakeoffFacade = MockService(SharedTakeoffFacade, { activeTakeoff$: of({} as any) });
    const libraryTakeoffDetailFacade = MockService(LibraryTakeoffDetailFacade, { availableSizes$: of([]), selectedSize$: of('') });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({}), FormsModule, ReactiveFormsModule],
      declarations: [
        LibraryTakeoffDetailComponent,
        MockComponent(ItemCatalogNumberComponent),
        MockComponent(ItemDescriptionComponent),
        MockComponent(ItemSizeComponent),
        MockComponent(TakeoffMeasureComponent),
      ],
      providers: [
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();

    TestBed.overrideProvider(LibraryTakeoffDetailFacade, { useFactory: () => libraryTakeoffDetailFacade });
  }));

  const setupFixture = () => {
    const fixture = TestBed.createComponent(LibraryTakeoffDetailComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup([]);
    fixture.detectChanges();
    return fixture;
  };

  it('should create', () => {
    const fixture = setupFixture();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should set the detail formGroup to the inputted takeoff form', () => {
    const expectedForm = new FormGroup([]);
    const fixture = setupFixture();
    fixture.componentInstance.takeoffForm = expectedForm;
    fixture.detectChanges();

    const formDirective = fixture.debugElement.query(By.directive(FormGroupDirective)).injector.get(FormGroupDirective);

    expect(formDirective.form).toBe(expectedForm);
  });

  it('should display item description', () => {
    const expectedDescription = 'item-description';
    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    sharedTakeoffFacade.activeTakeoff$ = of({ description: expectedDescription } as any);

    const fixture = setupFixture();

    const descriptionComponent = fixture.debugElement
      .query(By.directive(ItemDescriptionComponent))
      .injector.get(ItemDescriptionComponent);

    expect(descriptionComponent.description).toBe(expectedDescription);
  });

  it('should display item catalog number', () => {
    const expectedCatalogNo = 'item-catalog-no';
    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    sharedTakeoffFacade.activeTakeoff$ = of({ catalogNumber: expectedCatalogNo } as any);

    const fixture = setupFixture();

    const catalogComponent = fixture.debugElement
      .query(By.directive(ItemCatalogNumberComponent))
      .injector.get(ItemCatalogNumberComponent);

    expect(catalogComponent.catalogNumber).toBe(expectedCatalogNo);
  });

  describe('Item Size', () => {
    it('should display item size', () => {
      const fixture = setupFixture();
      const sizeComponent = fixture.debugElement.query(By.directive(ItemSizeComponent)).injector.get(ItemSizeComponent);

      expect(sizeComponent).not.toBeNull();
    });

    it('should configure the available sizes', () => {
      const availableSizes = ['size-a', 'size-b'];
      const takeoffDetailFacade = TestBed.inject(LibraryTakeoffDetailFacade);
      takeoffDetailFacade.availableSizes$ = of([...availableSizes]);
      const fixture = setupFixture();
      const sizeComponent = fixture.debugElement.query(By.directive(ItemSizeComponent)).injector.get(ItemSizeComponent);

      expect(sizeComponent.availableSizes).toEqual(availableSizes);
    });

    it('should update state when a size selection is made', () => {
      const selectedSize = 'size-a';
      const takeoffDetailFacade = TestBed.inject(LibraryTakeoffDetailFacade);
      const sizeSelectedSpy = spyOn(takeoffDetailFacade, 'sizeSelected');

      const fixture = setupFixture();
      fixture.componentInstance.takeoffForm.controls.size.setValue(selectedSize, { emitEvent: true });

      expect(sizeSelectedSpy).toHaveBeenCalledWith(selectedSize);
    });

    it('should NOT update state when no size selection was made but an undefined value received', () => {
      const takeoffDetailFacade = TestBed.inject(LibraryTakeoffDetailFacade);
      const sizeSelectedSpy = spyOn(takeoffDetailFacade, 'sizeSelected');

      const fixture = setupFixture();
      fixture.componentInstance.takeoffForm.controls.size.setValue(undefined, { emitEvent: true });

      expect(sizeSelectedSpy).not.toHaveBeenCalled();
    });

    it('should set isRequired to true if there are multiple sizes', () => {
      const availableSizes = ['size-a', 'size-b'];
      const takeoffDetailFacade = TestBed.inject(LibraryTakeoffDetailFacade);
      takeoffDetailFacade.availableSizes$ = of([...availableSizes]);
      const fixture = setupFixture();
      const sizeComponent = fixture.debugElement.query(By.directive(ItemSizeComponent)).injector.get(ItemSizeComponent);

      expect(sizeComponent.isRequired).toBeTrue();
    });

    [[], ['size-a']].forEach((testCase) => {
      it('should set isRequired to false if there is one or no sizes', () => {
        const availableSizes = testCase;
        const takeoffDetailFacade = TestBed.inject(LibraryTakeoffDetailFacade);
        takeoffDetailFacade.availableSizes$ = of([...availableSizes]);
        const fixture = setupFixture();
        const sizeComponent = fixture.debugElement.query(By.directive(ItemSizeComponent)).injector.get(ItemSizeComponent);

        expect(sizeComponent.isRequired).toBeFalsy();
      });
    });
  });
});
