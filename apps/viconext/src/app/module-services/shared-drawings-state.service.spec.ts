import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { ExportService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SharedDrawingsStateService } from './shared-drawings-state.service';

describe('SharedDrawingsStateService', () => {
  let annotationsFacadeStub: AnnotationsFacade;
  let exportServiceStub: ExportService;
  let mepAuthenticateFacadeStub: MepAuthenticateFacade;

  beforeEach(() => {
    annotationsFacadeStub = MockService(AnnotationsFacade, {
      updateAnnotationsScale: () => {},
    });
    exportServiceStub = MockService(ExportService, {});

    mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
      token$: of('1'),
      userId$: of('1'),
    });

    TestBed.configureTestingModule({
      providers: [
        SharedDrawingsStateService,
        {
          provide: AnnotationsFacade,
          useFactory: () => annotationsFacadeStub,
        },
        {
          provide: ExportService,
          useFactory: () => exportServiceStub,
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
      ],
    });
  });
  it('should be created', () => {
    const service = TestBed.inject(SharedDrawingsStateService);
    expect(service).toBeTruthy();
  });

  describe('canDeleteDrawing', () => {
    it('should pass for all drawingId', () => {
      const service = TestBed.inject(SharedDrawingsStateService);

      service.canDeleteDrawing('drawing-id').subscribe();

      expect(service.canDeleteDrawing).toBeTruthy();
    });
  });

  it('updateAnnotationsScale should call updateAnnotationsScale from annotationsFacade', () => {
    const service = TestBed.inject(SharedDrawingsStateService);
    const updateAnnotationsScaleSpy = spyOn(annotationsFacadeStub, 'updateAnnotationsScale');

    service.updateAnnotationsScale('1', 1);

    expect(updateAnnotationsScaleSpy).toHaveBeenCalledWith('1', 1);
  });

  it('updateEstimateItemsScale should do nothing', () => {
    const service = TestBed.inject(SharedDrawingsStateService);

    expect(service.updateEstimateItemsScale('1', 1)).toBeUndefined();
  });

  it('should clear auth session when we call clearSession()', () => {
    const mepAuthenticateFacadeStub = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacadeStub.clearSession = () => {};

    const clearSessionSpy = spyOn(mepAuthenticateFacadeStub, 'clearSession');
    const subject = TestBed.inject(SharedDrawingsStateService);

    subject.clearSession();

    expect(clearSessionSpy).toHaveBeenCalled();
  });

  it('exportDrawings should call exportDrawings from exportService', () => {
    const service = TestBed.inject(SharedDrawingsStateService);
    const exportDrawingsSpy = spyOn(exportServiceStub, 'exportDrawings');

    service.exportDrawings(['1'], 'estimateName');

    expect(exportDrawingsSpy).toHaveBeenCalledWith(['1'], 'estimateName');
  });

  it('saveEstimate should do nothing', () => {
    const service = TestBed.inject(SharedDrawingsStateService);

    expect(service.saveEstimate(<any>{})).toBeUndefined();
  });

  it('loadEstimate should do nothing', () => {
    const service = TestBed.inject(SharedDrawingsStateService);

    expect(service.loadEstimate('1')).toBeUndefined();
  });

  it('selectPhysicalDrawing should do nothing', () => {
    const service = TestBed.inject(SharedDrawingsStateService);

    expect(service.selectPhysicalDrawing('1')).toBeUndefined();
  });

  it('getProject should do nothing', () => {
    const service = TestBed.inject(SharedDrawingsStateService);

    expect(service.getProject('1')).toBeUndefined();
  });

  it('getFilesAndFolders should do nothing', () => {
    const service = TestBed.inject(SharedDrawingsStateService);

    expect(service.getFilesAndFolders()).toBeUndefined();
  });
});
