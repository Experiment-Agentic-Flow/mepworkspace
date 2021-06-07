import { TestBed } from '@angular/core/testing';;
import { hot } from 'jasmine-marbles/es6';
import { SharedAnnotationStateService } from './shared-annotations-state.service';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { DrawingsDataAccessConfig, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { DrawingsStateService } from './drawings-state.service';
import { AnnotationsFacade} from '@hcworkspace/shared/annotations/data-access';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';

describe('SharedAnnotationStateService', () => {
 const mockDrawingConfig = <any>{
    drawingsConvertURI: 'test-url',
  };

  const licenseFacadeStub = <any>{
    featureWBS$: of(false),
    featureBaseManageWBS$: of(false),
    featureFlagData$: of()
  }

  const estimateTakeoffFacadeStub = {
    selectedLineItem$: of(),
   
  };

  const wbsFacadeStub = <any> {
   toggleManageWbsSlider() {}
  }

  const estimatesFacadeStub = {
    selectedEstimateId$: of('id')
  }

  beforeEach(() => {
    const licenseFacadeStub = <any>{
      featureWBS$: of(false),
      featureBaseManageWBS$: of(false),
      featureFlagData$: of()
    }
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule
      ],
      providers: [
        SharedAnnotationStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: AnnotationsFacade, useValue: {} },
        { provide: DrawingsFacade, useValue: {} },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: MepAuthenticateFacade, useValue: {} },
        { provide: DrawingsDataAccessConfig, useFactory: () => mockDrawingConfig },
        { provide: DrawingsStateService, useValue: {} },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub }
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedAnnotationStateService);
    expect(subject).toBeTruthy();
  });
  
  it('should call addCanvasCommand on the annotationsFacade when addCanvasCommand is called', () => {
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    annotationsFacadeStub.setActiveCanvasCommand = () => {};

    const facadeSpy = spyOn(annotationsFacadeStub, 'setActiveCanvasCommand');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.addCanvasCommand({} as CanvasCommand);

    expect(facadeSpy).toHaveBeenCalled();
  });
  
  it('should call loadAnnotationsForDrawing on the annotationsFacade when loadAnnotationsForDrawing is called', () => {
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    annotationsFacadeStub.loadAnnotationsForDrawing = () => {};

    const facadeSpy = spyOn(annotationsFacadeStub, 'loadAnnotationsForDrawing');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.loadAnnotationsForDrawing('drawingId');

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call toggleManageWbsSlider on the WbsFacade',  () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    spyOn(wbsFacade, 'toggleManageWbsSlider');

    const service: SharedAnnotationStateService = TestBed.inject(SharedAnnotationStateService);
    service.toggleManageWbsSlider(true);

    expect(wbsFacade.toggleManageWbsSlider).toHaveBeenCalledWith(true);
  });
  describe('SetScale', () => {
    it('Should call drawingsFacade.editDrawingScale if scale and active drawing are truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.setScale({ id: 'ScaleId' }, { id: 'activeDrawId', scaleId: 'activeDrawScaleId' });

      expect(editDrawingScaleSpy).toHaveBeenCalledWith('activeDrawId', { id: 'ScaleId' }, 'activeDrawScaleId');
    });

    it('Should not call drawingsFacade.editDrawingScale if scale is falsy and activedrawing is Truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.setScale('', { id: 'activeDrawId' });

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });
  });

  it('should call AnnotationsFacade.createAnnotationGroup if called on the state service', () => {
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
    annotationsFacadeStub.createAnnotationGroup = (arg:any)=>{};

    const facadeSpy = spyOn(annotationsFacadeStub, 'createAnnotationGroup');
    const subject = TestBed.inject(SharedAnnotationStateService);
    const annotationGroup = <any>{ id: "test" };

    subject.createAnnotationGroup(annotationGroup);

    expect(facadeSpy).toHaveBeenCalledWith(annotationGroup);
  });

  it('should call loadAllScales on the drawingsFacade', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.loadAllScales = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'loadAllScales');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.loadAllScales();

    expect(facadeSpy).toHaveBeenCalled();
  });

  describe('lcFeatures$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_Features: value } });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.lcFeatures$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  it('should call clearSession on the authFacade when clearSession is called', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.clearSession = () => {};

    const facadeSpy = spyOn(mepAuthenticateFacade, 'clearSession');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.clearSession();

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call convertDrawing on the drawingsFacade when convertDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.convertDrawing = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'convertDrawing');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.convertDrawing('test', 'test', 'test', 'test');

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call deleteDrawing on the drawingsFacade when deleteDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.deleteDrawing = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'deleteDrawing');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.deleteDrawing('test');

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call canDeleteDrawing on the DrawingsStateService when canDeleteDrawing is called', () => {
    const drawingsStateServiceStub = TestBed.inject(DrawingsStateService) as DrawingsStateService;
    drawingsStateServiceStub.canDeleteDrawing = () => of();

    const serviceSpy = spyOn(drawingsStateServiceStub, 'canDeleteDrawing');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.canDeleteDrawing('test');

    expect(serviceSpy).toHaveBeenCalled();
  });

  it('should call selectDrawing on the drawingsFacade when selectDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.selectDrawing = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'selectDrawing');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.selectDrawing('test');

    expect(facadeSpy).toHaveBeenCalled();
  });

});
