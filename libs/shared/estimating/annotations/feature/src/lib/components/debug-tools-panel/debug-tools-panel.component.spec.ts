import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { MockService } from 'ng-mocks';
import { EMPTY, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DebugToolsPanelComponent } from './debug-tools-panel.component';

describe('DebugToolsPanelComponent', () => {
  let component: DebugToolsPanelComponent;
  let fixture: ComponentFixture<DebugToolsPanelComponent>;
  let annotationsFacade: AnnotationsFacade;
  let estimatesApi: EstimatesApi;
  let stateService: StateService;
  let selectedDrawing$: Subject<Drawing>;

  beforeEach(async () => {
    selectedDrawing$ = new Subject<Drawing>();

    annotationsFacade = MockService(AnnotationsFacade, {
      annotationGroups$: EMPTY,
      annotationGroupType$: EMPTY,
      annotationLength$: EMPTY,
      annotationQtyOrLinkChanged$: EMPTY,
      annotationsDeleted$: EMPTY,
      annotationsSaved$: EMPTY,
      currentAdderOrElevationValue$: EMPTY,
      currentAnnotation$: EMPTY,
      selectedAnnotationGroup$: EMPTY,
      selectedAnnotationId$: EMPTY,
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedSubJob$: EMPTY,
    });

    stateService = MockService(StateService, {
      selectedDrawing$: selectedDrawing$.asObservable(),
      isCurrentDrawingScaleIsometric$: EMPTY,
      featureShowSourceName$: EMPTY,
      selectedEstimateId$: EMPTY,
      disconnected: signal(false),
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
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    // reset created component so that the one from a previous test is not used accidentally
    component = undefined!;
    fixture = undefined!;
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

  describe('classification', () => {
    const mockDrawingWithClassification: Partial<Drawing> = {
      id: 'drawing-1',
      classificationDiscipline: 'Mechanical',
      classificationSubcategory: 'HVAC',
      classificationDocumentType: 'Floor Plan',
      classificationRegion: 'North',
      classificationReasoning: 'Detected by AI',
    };
    const expectedClassification = {
      discipline: 'Mechanical',
      subcategory: 'HVAC',
      documentType: 'Floor Plan',
      region: 'North',
      reasoning: 'Detected by AI',
    };

    it('should set classification from drawing when drawing has classification fields', () => {
      createComponent();

      selectedDrawing$.next(mockDrawingWithClassification as Drawing);

      expect(component.classification).toEqual(expectedClassification);
    });

    it('should set classification to an object with undefined fields when drawing has no classification fields', () => {
      createComponent();
      selectedDrawing$.next(mockDrawingWithClassification as Drawing);

      selectedDrawing$.next({ id: 'drawing-2' } as Drawing);

      expect(component.classification).toEqual({
        discipline: undefined,
        subcategory: undefined,
        documentType: undefined,
        region: undefined,
        reasoning: undefined,
      });
    });

    it('should set classification to null when drawing is null', () => {
      createComponent();
      selectedDrawing$.next(mockDrawingWithClassification as Drawing);

      selectedDrawing$.next(null as unknown as Drawing);

      expect(component.classification).toBeNull();
    });

    it('should set drawingId from the emitted drawing', () => {
      createComponent();

      selectedDrawing$.next(mockDrawingWithClassification as Drawing);

      expect(component.drawingId).toBe('drawing-1');
    });

    it('should not update classification after ngOnDestroy unsubscribes', () => {
      createComponent();
      component.ngOnDestroy();

      selectedDrawing$.next(mockDrawingWithClassification as Drawing);

      expect(component.classification).toBeNull();
    });
  });
});
