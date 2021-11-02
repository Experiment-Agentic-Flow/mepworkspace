import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationDetailsComponent } from './annotation-details.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { ScalesService } from '../../services/scales.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

describe('AnnotationDetailsComponent', () => {
  let component: AnnotationDetailsComponent;
  let fixture: ComponentFixture<AnnotationDetailsComponent>;

  const stateServiceStub = {
    featureAnnotationProperties$: of(),
    selectedDrawing$: of()
  };

  const annotationsFacadeStub: AnnotationsFacade = <any>{
    annotationType$: of(),
    selectedAnnotationGroup$: of()
  }

  const scalesServiceStub: Partial<ScalesService> = {
    scales$: of([{ id: 'test' }])
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, NgSelectModule, FormsModule, ReactiveFormsModule],
      declarations: [AnnotationDetailsComponent],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ScalesService, useFactory:() => scalesServiceStub},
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
        user: { id: 'id', name: 'test' },
        annotations: []
      })

    component.ngOnInit();
    fixture.detectChanges();
    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      expect(component.annotationGroupDetails).toEqual(data);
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

});
