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
    selectedAnnotationGroup$: of(),
    annotationCount$: of(),
    selectedAnnotationWorkspaceDataChange() {}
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

  it('selectedAnnotationGroup$ should set detail scale and label value of workspace', () => {
    const mockDetailScale = { id: '123', scale: { id: 'id', drawingUoM: { abbreviation: 'cm' } } };
    const mockAnnotations = [{ detailScale: mockDetailScale, label: 'workspace 1' }];
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = of(<any>{
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: mockAnnotations,
    });

    const scalesService = TestBed.inject(ScalesService);
    scalesService.scales$ = of(<any>[mockDetailScale]);

    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      expect(component.annotationGroupDetails).toEqual(data);
      expect(component.detailScale.value).toEqual(data.annotations[0].detailScale);
      expect(component.label.value).toBe(data.annotations[0].label);
    });
  });

  it('selectedAnnotationGroup$ should not set detail scale if it is null', () => {
    const mockAnnotations = [{ detailScale: null, label: 'workspace 1' }];
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = of(<any>{
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: mockAnnotations,
    });

    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      expect(component.detailScale.value).toEqual(null);
    });
  });

  it('selectedAnnotationGroup$ should not set detail scale and label if annotationGroupDetails is null', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = of(null);

    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      expect(component.detailScale.value).toEqual(null);
    });
  });

  it('annotationType$ should return type of the annotation', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.annotationType$ = of('rectangleWorkspace');

    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.annotationType$.subscribe((data) => {
      expect(component.annotationType).toEqual(data);
    });
  });

  it('onWorkspaceDataChange should call selectedAnnotationWorkspaceDataChange on facade to update workspace name', () => {
    const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;

    const workspace = { label: 'workspace test', detailScale: undefined };
    component.detailScale.setValue(undefined);

    fixture.detectChanges();
    const annotationsFacadeSpy = spyOn(annotationsFacade, 'selectedAnnotationWorkspaceDataChange');

    component.onWorkspaceDataChange(workspace.label);
    fixture.detectChanges();

    expect(annotationsFacadeSpy).toHaveBeenCalledWith(workspace);
  });

  it('onWorkspaceDataChange should call selectedAnnotationWorkspaceDataChange on facade to update workspace detail scale', () => {
    const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;

    const mockDetailScale = { id: '123', scale: { id: 'id', drawingUoM: { abbreviation: 'cm' } } };
    const workspace = { label: 'workspace test 1', detailScale: mockDetailScale };
    component.label.setValue(workspace.label);

    fixture.detectChanges();
    const annotationsFacadeSpy = spyOn(annotationsFacade, 'selectedAnnotationWorkspaceDataChange');

    component.onWorkspaceDataChange(workspace.detailScale);
    fixture.detectChanges();

    expect(annotationsFacadeSpy).toHaveBeenCalledWith(workspace);
  });
});
