import { TestBed, waitForAsync } from '@angular/core/testing';
import {
  COMPOSITION_BUFFER_MODE,
  FormGroup,
  FormGroupDirective,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { By } from '@angular/platform-browser';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import {
  ItemCatalogNumberComponent,
  ItemDescriptionComponent,
} from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { ItemSizeComponent } from 'libs/shared/estimating/user-interface/content/src/lib/components/item-size/item-size.component';
import { MockComponent, MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { LibraryTakeoffDetailComponent } from '../library-takeoff-detail/library-takeoff-detail.component';

describe('LibraryTakeoffPanelComponent', () => {
  beforeEach(waitForAsync(() => {
    const sharedTakeoffFacade = MockService(SharedTakeoffFacade, { activeTakeoff$: of({} as any) });
    const libraryTakeoffFacade = MockService(LibraryTakeoffFacade, { availableSizes$: of([]) });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({}), FormsModule, ReactiveFormsModule],
      declarations: [
        LibraryTakeoffDetailComponent,
        MockComponent(ItemCatalogNumberComponent),
        MockComponent(ItemDescriptionComponent),
        MockComponent(ItemSizeComponent),
      ],
      providers: [
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: LibraryTakeoffFacade, useFactory: () => libraryTakeoffFacade },
        Store,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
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

  it('should display item size', () => {
    const fixture = setupFixture();
    const sizeComponent = fixture.debugElement.query(By.directive(ItemSizeComponent)).injector.get(ItemSizeComponent);

    expect(sizeComponent).not.toBeNull();
  });

  it('should add item size to the form', () => {
    const sizesSource = new Subject<string[]>();

    const expectedSizes = ['size-a', 'size-b'];
    const libraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
    libraryTakeoffFacade.availableSizes$ = sizesSource.asObservable();

    const fixture = setupFixture();

    const setValueSpy = jasmine.createSpy('setValue');
    fixture.componentInstance.takeoffForm.controls.sizes.setValue = setValueSpy;
    sizesSource.next(expectedSizes);

    expect(setValueSpy).toHaveBeenCalledWith(expectedSizes);
  });
});
