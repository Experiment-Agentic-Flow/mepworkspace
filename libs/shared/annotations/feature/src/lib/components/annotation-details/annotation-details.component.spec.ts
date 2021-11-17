import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationDetailsComponent } from './annotation-details.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';

describe('AnnotationDetailsComponent', () => {
  let component: AnnotationDetailsComponent;
  let fixture: ComponentFixture<AnnotationDetailsComponent>;

  const stateServiceStub = {
    featureAnnotationProperties$: of(),
    selectedDrawing$: of()
  };

  const annotationsFacadeStub: AnnotationsFacade = <any>{
    annotationType$: of(),
    selectedAnnotationGroup$: of(),
    annotationCount$: of(),
    selectedAnnotationSegmentsCount$: of(),
    includeInCount() { },
    selectedAnnotationId$: of(),
    countedValueByAnnotationId$: of()
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AnnotationDetailsComponent],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get annotationDetails on ngOnInit()', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = of(
      <any>{
        id: '123',
        user: { id: 'id', name: 'test' }
      })

    component.ngOnInit();
    fixture.detectChanges();
    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      expect(component.annotationGroupDetails).toEqual(data);
    });
  });

  it('should get annotationCount on ngOnInit()', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.annotationCount$ = of(
      {
        counted: 2, totalCount: 2
      })

    component.ngOnInit();
    fixture.detectChanges();
    annotationsFacade.annotationCount$.subscribe((data) => {
      expect(component.annotationCount).toEqual(data);
    });
  });

  it('should get selectedAnnotationSegmentsCount on ngOnInit()', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationSegmentsCount$ = of(
      {
        countedSegments: 2, totalCount: 2
      })

    component.ngOnInit();
    fixture.detectChanges();
    annotationsFacade.selectedAnnotationSegmentsCount$.subscribe((data) => {
      expect(component.annotationSegmentsCount).toEqual(data);
    });
  });

  describe('selectedDrawing$', () => {
    it('should get selectedDrawing on ngOnInit()', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedDrawing$ = of(
        <any>{
          id: '123',
          scale: { id: 'id', drawingUoM: { abbreviation: 'cm' } }
        })

      component.ngOnInit();
      fixture.detectChanges();
      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toEqual('cm');
      });
    });

    it('should return undefined when drawing does not having UOM', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedDrawing$ = of(
        <any>{
          id: '123',
          scale: { id: 'id' }
        })

      component.ngOnInit();
      fixture.detectChanges();
      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toBeUndefined()
      });
    });

    it('should return undefined when drawing does not having scale', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedDrawing$ = of(
        <any>{
          id: '123'
        })

      component.ngOnInit();
      fixture.detectChanges();
      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toBeUndefined()
      });
    });

    it('should return undefined when drawing is null', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedDrawing$ = of(undefined)
      
      component.ngOnInit();
      fixture.detectChanges();
      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toBeUndefined()
      });
    });
  });

  describe('countedValueByAnnotationId$', () => {
    it('should get includeInCount', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.selectedAnnotationId$ = of(
        <any>{
          selectedAnnotationId: '123',
          user: { id: 'id', name: 'test' }
        })
      annotationsFacade.countedValueByAnnotationId$ = of(true);
      component.annotationCount = { counted: 1, totalCount: 2 };

      component.ngOnInit();
      fixture.detectChanges();
      annotationsFacade.selectedAnnotationId$.subscribe(() => {
        annotationsFacade.countedValueByAnnotationId$.subscribe((counted) => {
          expect(component.includeInCount).toEqual(counted);
        });
      });
    });

    it('should get includeInCount as false when all annotations are uncounted', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.selectedAnnotationId$ = of(
        <any>{
          selectedAnnotationId: '123',
          user: { id: 'id', name: 'test' }
        })
      annotationsFacade.countedValueByAnnotationId$ = of(false)
      component.annotationCount = { counted: 0, totalCount: 2 };

      component.ngOnInit();
      fixture.detectChanges();
      annotationsFacade.selectedAnnotationId$.subscribe(() => {
        annotationsFacade.countedValueByAnnotationId$.subscribe((counted) => {
          expect(component.includeInCount).toBeFalsy();
        });
      });
    });

    it('should get includeInCount as null when selectedAnnotationId is null', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.selectedAnnotationId$ = of(null);
      annotationsFacade.countedValueByAnnotationId$ = of(true)

      component.ngOnInit();
      fixture.detectChanges();
      annotationsFacade.selectedAnnotationId$.subscribe((id) => {
        expect(id).toBeNull();
      });
    });
  });

  it('should call onIncludeInCountChange', () => {
    const event = { target: { 'checked': true } }
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const expectedSpy = spyOn(annotationsFacade, 'includeInCount');

    component.onIncludeInCountChange(event);
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
  });

});
