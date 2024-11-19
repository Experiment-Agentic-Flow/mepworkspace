import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DebugToolsPanelComponent } from './debug-tools-panel.component';

describe('DebugToolsPanelComponent', () => {
  let component: DebugToolsPanelComponent;
  let fixture: ComponentFixture<DebugToolsPanelComponent>;
  let annotationsFacade: AnnotationsFacade;
  let estimatesApi: EstimatesApi;
  let stateService: StateService;

  beforeEach(async () => {
    annotationsFacade = MockService(AnnotationsFacade, {
      activeCanvasCommand$: EMPTY,
      annotationCount$: EMPTY,
      annotationGroups$: EMPTY,
      annotationGroupType$: EMPTY,
      annotationLength$: EMPTY,
      annotationQtyOrLinkChanged$: EMPTY,
      annotationsDeleted$: EMPTY,
      annotationsSaved$: EMPTY,
      countedValueByAnnotationId$: EMPTY,
      currentAdderOrElevationValue$: EMPTY,
      currentAnnotation$: EMPTY,
      drawingCompareMatrix$: EMPTY,
      selectedAnnotationSegmentsCount$: EMPTY,
      selectedAnnotationGroup$: EMPTY,
      selectedAnnotationId$: EMPTY,
      selectedAnnotationSegmentDetails$: EMPTY,
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedSubJob$: EMPTY,
    });

    stateService = MockService(StateService, {
      selectedDrawing$: EMPTY,
      isCurrentDrawingScaleIsometric$: EMPTY,
      featureShowSourceName$: EMPTY,
      selectedEstimateId$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
            reRenderOnLangChange: false,
          },
        }),
        TranslocoLocaleModule,
        NgSelectModule,
        FormsModule,
        ReactiveFormsModule,
      ],
      declarations: [DebugToolsPanelComponent],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: StateService, useValue: stateService },
        provideTranslocoLocale(),
      ],
    }).compileComponents();

    // reset created component so that the one from a previous test is not used accidentally
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DebugToolsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('ngOnDestroy', () => {
    it('should call next on the unsubscribe subject', () => {
      createComponent();
      jest.spyOn(component.unsubscribe, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe.next).toHaveBeenCalled();
    });
  });
});
