import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { MeasurementSummaryComponent } from './measurement-summary.component';

describe('MeasurementSummaryComponent', () => {
  let component: MeasurementSummaryComponent;
  let fixture: ComponentFixture<MeasurementSummaryComponent>;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade);
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [MeasurementSummaryComponent],
      providers: [{ provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade }],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(MeasurementSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('downloadMeasurementSummary', () => {
    it('should download the measurement summary', () => {
      createComponent().downloadMeasurementSummary();

      expect(sharedGraphicalTakeoffFacade.measurementSummary).toHaveBeenCalled();
    });
  });

  describe('closeMeasurementSummaryPanel', () => {
    it('should call toggleIsInAppMeasurementSummaryEnabled with false ( close panel )', () => {
      createComponent();

      component.closeMeasurementSummaryPanel();

      expect(sharedGraphicalTakeoffFacade.toggleIsInAppMeasurementSummaryEnabled).toHaveBeenCalledExactlyOnceWith(
        false
      );
    });
  });
});
