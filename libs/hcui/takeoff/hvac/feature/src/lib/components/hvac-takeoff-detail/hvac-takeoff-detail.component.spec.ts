import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import {
  ItemCatalogNumberComponent,
  ItemDescriptionComponent,
} from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { StoreModule } from '@ngrx/store';
import { ItemSizeComponent } from 'libs/shared/estimating/user-interface/content/src/lib/components/item-size/item-size.component';
import { MockComponent } from 'ng-mocks';
import { HvacTakeoffDetailComponent } from './hvac-takeoff-detail.component';
import { HvacTakeoffDimensionsComponent } from '../hvac-takeoff-dimensions/hvac-takeoff-dimensions.component';
import { WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';

describe('HvacTakeoffDetailComponent', () => {
  beforeEach(waitForAsync(() => {


    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({}), FormsModule, ReactiveFormsModule],
      declarations: [
        HvacTakeoffDetailComponent,
        MockComponent(TakeoffMeasureComponent),
        MockComponent(WbsExtendedSelectionComponent),
      ],
      providers: [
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
    const fixture = setupFixture();
    fixture.detectChanges();

    const formDirective = fixture.debugElement.query(By.directive(FormGroupDirective)).injector.get(FormGroupDirective);

    expect(formDirective.form).toBe(fixture.componentInstance.takeoffForm);
  });

  describe('WbsComponent', () => {
    it('should have the takeoffForm set', () => {
      const fixture = setupFixture();
      const wbsComponent = fixture.debugElement
        .query(By.directive(WbsExtendedSelectionComponent))
        .injector.get(WbsExtendedSelectionComponent);

      expect(wbsComponent.form).toBe(fixture.componentInstance.takeoffForm);
    });
  });

  describe('TakeoffMeasureComponent', () => {
    it('should display the measure type and set to read only', () => {
      const fixture = setupFixture();

      const measureTypeComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(measureTypeComponent.isMeasureTypeReadOnly).toBe(true);
    });
  });
});
