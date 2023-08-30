import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import {
  ItemCatalogNumberComponent,
  ItemDescriptionComponent,
} from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { StoreModule } from '@ngrx/store';
import { ItemSizeComponent } from 'libs/shared/estimating/user-interface/content/src/lib/components/item-size/item-size.component';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { HvacTakeoffDetailComponent } from './hvac-takeoff-detail.component';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { HvacTakeoffDimensionsComponent } from '../hvac-takeoff-dimensions/hvac-takeoff-dimensions.component';

describe('HvacTakeoffDetailComponent', () => {
  beforeEach(waitForAsync(() => {
    const sharedTakeoffFacade = MockService(SharedTakeoffFacade, { activeTakeoff$: of({} as any) });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({}), FormsModule, ReactiveFormsModule],
      declarations: [
        HvacTakeoffDetailComponent,
        MockComponent(ItemCatalogNumberComponent),
        MockComponent(ItemDescriptionComponent),
        MockComponent(ItemSizeComponent),
        MockComponent(TakeoffMeasureComponent),
        MockComponent(HvacTakeoffDimensionsComponent),
      ],
      providers: [
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();

  }));

  const setupFixture = () => {
    const fixture = TestBed.createComponent(HvacTakeoffDetailComponent);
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

  it('should display the measure type and set to read only', () => {
    const expectedDescription = 'item-description';
    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    sharedTakeoffFacade.activeTakeoff$ = of({ measureType: ItemMeasureType.Count } as any);

    const fixture = setupFixture();

    const measureTypeComponent = fixture.debugElement
      .query(By.directive(TakeoffMeasureComponent))
      .injector.get(TakeoffMeasureComponent);

    expect(measureTypeComponent.isMeasureTypeReadOnly).toBe(true);
  });
  
});
