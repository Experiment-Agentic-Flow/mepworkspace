import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateWithCustomerId, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { SharedGraphicalTakeoffApi, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, NEVER, Observable, of } from 'rxjs';
import { LiveCountMessageHandler } from './livecount-message.handler';
import { LiveCountMessageName } from './models/livecount-message-names';
import { ReceivedLiveCountMessage, RefreshType } from './models/livecount-messages';

describe('LiveCountMessageHandler', () => {
  let annotationsApi: AnnotationsApi;
  let annotationsFacade: AnnotationsFacade;
  let canvasManager: CanvasManager;
  let customerApi: CustomerApi;
  let detachedWindowService: DetachedWindowService;
  let drawingsFacade: DrawingsFacade;
  let estimatesApi: EstimatesApi;
  let layersFacade: LayersFacade;
  let livecountJobsFacade: LivecountJobsFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let livecountMessageHandler: LiveCountMessageHandler;
  let router: Router;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let stylesFacade: StylesFacade;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      updateFilterTakeoffIds: jest.fn().mockName('updateFilterTakeoffIds'),
    });

    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    customerApi = MockService(CustomerApi, {
      customerSelected: signal(false),
    });
    spyOnAllFunctions(customerApi);

    drawingsFacade = MockService(DrawingsFacade);
    drawingsFacade.selectedId$ = EMPTY;
    spyOnAllFunctions(drawingsFacade);

    estimatesApi = MockService(EstimatesApi, {
      get selectedEstimateId() {
        return signal(undefined);
      },
    });
    spyOnAllFunctions(estimatesApi);
    estimatesApi.selectedEstimateId$ = NEVER;

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get isInitializedCanvasManager$() {
        return of(false);
      },
      get isInitializedCanvasManager() {
        return signal(false);
      },
      get takeoffInProgress() {
        return signal(undefined);
      },
      clearTakeoffInProgress: jest.fn().mockName('clearTakeoffInProgress'),
      selectAnnotationsByTakeoffIds: jest.fn().mockName('selectAnnotationsByTakeoffIds'),
      enableTakeoffEditing: jest.fn().mockName('enableTakeoffEditing'),
      disableTakeoffEditing: jest.fn().mockName('disableTakeoffEditing'),
      startTakeoff: jest.fn().mockName('startTakeoff'),
    });

    layersFacade = MockService(LayersFacade);
    spyOnAllFunctions(layersFacade);
    layersFacade.layers$ = NEVER;

    livecountJobsFacade = MockService(LivecountJobsFacade, {
      pendingJobToSelect: signal(null),
    });
    spyOnAllFunctions(livecountJobsFacade);

    mepAuthenticateFacade = MockService(MepAuthenticateFacade);
    spyOnAllFunctions(mepAuthenticateFacade);

    stylesFacade = MockService(StylesFacade);
    stylesFacade.companyStyles$ = NEVER;
    stylesFacade.jobStyles$ = NEVER;
    stylesFacade.activeStyle$ = NEVER;
    stylesFacade.activeStyleId$ = NEVER;
    spyOnAllFunctions(stylesFacade);

    router = MockService(Router);
    spyOnAllFunctions(router);

    detachedWindowService = MockService(DetachedWindowService);
    spyOnAllFunctions(detachedWindowService);
    jest.spyOn(detachedWindowService, 'isThisWindowDetached').mockReturnValue(false);

    livecountMessageHandler = TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: CustomerApi, useValue: customerApi },
        { provide: DetachedWindowService, useValue: detachedWindowService },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: LayersFacade, useValue: layersFacade },
        { provide: LivecountJobsFacade, useValue: livecountJobsFacade },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: Router, useValue: router },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: StylesFacade, useValue: stylesFacade },
      ],
    }).inject(LiveCountMessageHandler);
  });

  describe('handle', () => {
    describe('addTakeoff', () => {
      beforeEach(() => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'isInitializedCanvasManager$', 'get').mockReturnValue(of(true));
        (router.isActive as jest.Mock).mockReturnValue(true);
      });

      it('should set length takeoff tool if takeoffMode is Length', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.addTakeoff,
          actionParams: {
            takeoffId: 'test-takeoffId',
            takeoffMode: 'Length',
            drawingId: 'test-drawingId',
            systemId: 'test-layerId',
            systemName: 'Test Layer Name',
          },
        });

        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          takeoffId: 'test-takeoffId',
          itemDescription: undefined,
          annotationGroupType: AnnotationGroupType.lengthTakeoff,
          isLinkToEstimatingStep: false,
          presentation: 'primary',
        } as TakeoffInProgress);
      });

      it('should set manual count takeoff tool if takeoffMode is Count', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.addTakeoff,
          actionParams: {
            takeoffId: 'test-takeoffId',
            takeoffMode: 'Count',
            drawingId: 'test-drawingId',
            systemId: 'test-layerId',
            systemName: 'Test Layer Name',
          },
        });

        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          takeoffId: 'test-takeoffId',
          itemDescription: undefined,
          annotationGroupType: AnnotationGroupType.manualCountTakeoff,
          isLinkToEstimatingStep: false,
          presentation: 'primary',
        } as TakeoffInProgress);
      });

      it('should set area takeoff tool if takeoffMode is Area', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.addTakeoff,
          actionParams: {
            takeoffId: 'test-takeoffId',
            takeoffMode: 'Area',
            drawingId: 'test-drawingId',
            systemId: 'test-layerId',
            systemName: 'Test Layer Name',
          },
        });

        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          takeoffId: 'test-takeoffId',
          itemDescription: undefined,
          annotationGroupType: AnnotationGroupType.areaTakeoff,
          isLinkToEstimatingStep: false,
          presentation: 'primary',
        } as TakeoffInProgress);
      });

      it('should throw if takeoffMode is unknown', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.addTakeoff,
          actionParams: {
            takeoffId: 'test-takeoffId',
            takeoffMode: 'NotAKnownMode',
            drawingId: 'test-drawingId',
            systemId: 'test-layerId',
            systemName: 'Test Layer Name',
          },
        });

        expect(TestBed.inject(Logger).error).toHaveBeenCalled();
      });

      it('should navigate to drawing canvas page if the actual route is not graphical takeoff', () => {
        (router.isActive as jest.Mock).mockReturnValue(false);

        livecountMessageHandler.handle({
          action: LiveCountMessageName.addTakeoff,
          actionParams: {
            takeoffId: 'test-takeoffId',
            takeoffMode: 'Count',
            drawingId: 'test-drawingId',
            systemId: 'test-layerId',
            systemName: 'test-layerName',
          },
        });

        expect(router.navigate).toHaveBeenCalledWith(['/' + ROUTE_PATHS.GRAPHICAL_TAKEOFF], { replaceUrl: true });
      });

      it('should select drawing and tool after navigate to graphical takeoff page', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.addTakeoff,
          actionParams: {
            takeoffId: 'test-takeoffId',
            takeoffMode: 'Count',
            drawingId: 'test-drawingId',
            systemId: 'test-layerId',
            systemName: 'test-layerName',
          },
        });

        expect(drawingsFacade.selectDrawing).toHaveBeenCalledWith('test-drawingId');
      });

      describe('setOrCreateActiveLayer', () => {
        it('should do nothing if the layer name from LayersFacade.layers$ is null or undefined', () => {
          layersFacade.layers$ = of([{ nodeName: null } as LayerNode]);

          livecountMessageHandler.handle({
            action: LiveCountMessageName.addTakeoff,
            actionParams: {
              takeoffId: 'test-takeoffId',
              takeoffMode: 'Count',
              drawingId: 'test-drawingId',
              systemId: 'test-layerId',
              systemName: 'Test Layer Name',
            },
          });

          expect(layersFacade.setActiveLayer).not.toHaveBeenCalled();
          expect(stylesFacade.setActiveStyle).not.toHaveBeenCalled();
        });

        it('should do nothing for empty layer name', () => {
          livecountMessageHandler.handle({
            action: LiveCountMessageName.addTakeoff,
            actionParams: {
              takeoffId: 'test-takeoffId',
              takeoffMode: 'Count',
              drawingId: 'test-drawingId',
              systemId: 'test-layerId',
              systemName: '',
            },
          });

          expect(layersFacade.setActiveLayer).not.toHaveBeenCalled();
          expect(stylesFacade.setActiveStyle).not.toHaveBeenCalled();
        });

        it('should set the layer as active if is found by name', () => {
          const layerName = 'layerName';
          const layerId = 'layerId';
          layersFacade.layers$ = of([{ id: layerId, nodeName: layerName } as LayerNode]);
          stylesFacade.activeStyleId$ = of('styleId');

          livecountMessageHandler.handle({
            action: LiveCountMessageName.addTakeoff,
            actionParams: {
              takeoffId: 'test-takeoffId',
              takeoffMode: 'Count',
              drawingId: 'test-drawingId',
              systemId: 'test-layerId',
              systemName: layerName,
            },
          });

          expect(layersFacade.setActiveLayer).toHaveBeenCalledWith(layerId);
          expect(stylesFacade.setActiveStyle).not.toHaveBeenCalled();
        });

        it('should set active style if it is set on layer', () => {
          const layerName = 'layerName';
          const layerId = 'layerId';
          layersFacade.layers$ = of([
            { id: layerId, nodeName: layerName, metadata: { styleReferenceId: 'styleId' } } as LayerNode,
          ]);
          stylesFacade.activeStyleId$ = of('styleId');

          livecountMessageHandler.handle({
            action: LiveCountMessageName.addTakeoff,
            actionParams: {
              takeoffId: 'test-takeoffId',
              takeoffMode: 'Count',
              drawingId: 'test-drawingId',
              systemId: 'test-layerId',
              systemName: layerName,
            },
          });

          expect(layersFacade.setActiveLayer).toHaveBeenCalledWith(layerId);
          expect(stylesFacade.setActiveStyle).toHaveBeenCalledWith('styleId');
        });

        describe('createLayer()', () => {
          it('should create the layer and set it as active', () => {
            const layerName = 'created_LayerName';
            const layerId = 'created_LayerId';

            let index = 0;
            layersFacade.layers$ = new Observable((observer) => {
              index++;
              if (index === 1) {
                observer.next([]);
              } else {
                observer.next([{ nodeName: layerName, id: layerId } as LayerNode]);
              }
            });

            livecountMessageHandler.handle({
              action: LiveCountMessageName.addTakeoff,
              actionParams: {
                takeoffId: 'test-takeoffId',
                takeoffMode: 'Count',
                drawingId: 'test-drawingId',
                systemId: 'test-layerId',
                systemName: layerName,
              },
            });

            expect(layersFacade.createLayer).toHaveBeenCalledWith(layerName, null);
            expect(layersFacade.setActiveLayer).toHaveBeenCalledWith(layerId);
            expect(stylesFacade.setActiveStyle).not.toHaveBeenCalled();
          });

          it('should create the layer, set it as active and set the job style as active', () => {
            const layerName = 'created_LayerName';
            const layerId = 'created_LayerId';
            const styleId = 'styleId';

            let index = 0;
            layersFacade.layers$ = new Observable((observer) => {
              index++;
              if (index === 1) {
                observer.next([]);
              } else {
                observer.next([
                  { nodeName: layerName, id: layerId, metadata: { styleReferenceId: styleId } } as LayerNode,
                ]);
              }
            });
            stylesFacade.jobStyles$ = of([{ id: 'styleId1' } as Style, { id: 'styleId2', name: layerName } as Style]);
            stylesFacade.activeStyleId$ = of(styleId);

            livecountMessageHandler.handle({
              action: LiveCountMessageName.addTakeoff,
              actionParams: {
                takeoffId: 'test-takeoffId',
                takeoffMode: 'Count',
                drawingId: 'test-drawingId',
                systemId: 'test-layerId',
                systemName: layerName,
              },
            });

            expect(layersFacade.createLayer).toHaveBeenCalledWith(layerName, null);
            expect(layersFacade.setActiveLayer).toHaveBeenCalledWith(layerId);
            expect(stylesFacade.setActiveStyle).toHaveBeenCalledWith(styleId);
          });

          it('should set active the job style with the same name as layer', () => {
            const layerName = 'layerName';
            const layerId = 'layerId';

            let index = 0;
            layersFacade.layers$ = new Observable((observer) => {
              index++;
              if (index === 1) {
                observer.next([]);
              } else {
                observer.next([{ nodeName: layerName, id: layerId } as LayerNode]);
              }
            });
            stylesFacade.companyStyles$ = of([]);
            stylesFacade.jobStyles$ = of([{ id: 'styleId1' } as Style, { id: 'styleId2', name: layerName } as Style]);

            livecountMessageHandler.handle({
              action: LiveCountMessageName.addTakeoff,
              actionParams: {
                takeoffId: 'test-takeoffId',
                takeoffMode: 'Count',
                drawingId: 'test-drawingId',
                systemId: 'test-layerId',
                systemName: layerName,
              },
            });

            expect(layersFacade.setActiveLayer).toHaveBeenCalledWith(layerId);
            expect(layersFacade.editLayer).toHaveBeenCalledWith(layerId, layerName, 'styleId2');
            expect(stylesFacade.setActiveStyle).toHaveBeenCalledWith('styleId2');
          });

          it('should launch create style modal if job style does not exist', () => {
            const layerName = 'layerName';
            const layerId = 'layerId';

            let index = 0;
            layersFacade.layers$ = new Observable((observer) => {
              index++;
              if (index === 1) {
                observer.next([]);
              } else {
                observer.next([{ nodeName: layerName, id: layerId } as LayerNode]);
              }
            });
            stylesFacade.jobStyles$ = of([]);
            stylesFacade.companyStyles$ = of(undefined);

            livecountMessageHandler.handle({
              action: LiveCountMessageName.addTakeoff,
              actionParams: {
                takeoffId: 'test-takeoffId',
                takeoffMode: 'Count',
                drawingId: 'test-drawingId',
                systemId: 'test-layerId',
                systemName: layerName,
              },
            });

            expect(layersFacade.setActiveLayer).toHaveBeenCalledWith(layerId);
            expect(stylesFacade.toggleCreateStyleForLayerDialog).toHaveBeenCalledWith(layerId, layerName);
          });
        });
      });

      it('should do nothing if window is detached', () => {
        (detachedWindowService.isThisWindowDetached as jest.Mock).mockReturnValue(true);

        livecountMessageHandler.handle({
          action: LiveCountMessageName.addTakeoff,
          actionParams: {
            takeoffId: 'test-takeoffId',
            takeoffMode: 'Count',
            drawingId: 'test-drawingId',
            systemId: 'test-layerId',
            systemName: 'Test Layer Name',
          },
        });

        expect(sharedGraphicalTakeoffApi.startTakeoff).not.toHaveBeenCalled();
      });
    });

    describe('updateAccessToken', () => {
      it('should update access token', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.updateAccessToken,
          actionParams: {
            accessToken: 'test-accessToken',
          },
        });

        expect(mepAuthenticateFacade.updateAccessToken).toHaveBeenCalledWith('test-accessToken');
      });
    });

    describe('updateJob', () => {
      it('should patch imperial job by id', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.updateJob,
          actionParams: {
            id: 'updated_job_id',
            name: 'updated_job_name',
            industry: 'Electrical',
            systemOfMeasurement: 'Imperial',
          },
        });

        expect(livecountJobsFacade.patchJobById).toHaveBeenCalledWith('updated_job_id', {
          name: 'updated_job_name',
          industry: 'Electrical',
          measurementSystem: MeasurementSystem.UsScale,
        });
      });

      it('should patch metric job by id', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.updateJob,
          actionParams: {
            id: 'updated_job_id',
            name: 'updated_job_name',
            industry: 'Mechanical',
            systemOfMeasurement: 'Metric',
          },
        });

        expect(livecountJobsFacade.patchJobById).toHaveBeenCalledWith('updated_job_id', {
          name: 'updated_job_name',
          industry: 'Mechanical',
          measurementSystem: MeasurementSystem.MetricScale,
        });
      });
    });

    describe('setDrawingActive', () => {
      it('should select drawing', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.setDrawingActive,
          actionParams: {
            drawingId: 'test-drawingId',
          },
        });

        expect(drawingsFacade.selectDrawing).toHaveBeenCalledWith('test-drawingId');
      });
    });

    describe('setJobActive', () => {
      describe('if customer is selected', () => {
        beforeEach(() => {
          jest.spyOn(customerApi, 'customerSelected').mockImplementation(signal(true));
        });

        it('should set sub-job but not navigate to job page when job is already selected', () => {
          const setJobId = 'test-jobId';
          jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal(setJobId));
          jest.spyOn(livecountJobsFacade, 'pendingJobToSelect').mockImplementation(signal(undefined));

          livecountMessageHandler.handle({
            action: LiveCountMessageName.setJobActive,
            actionParams: {
              id: setJobId,
              filterJobId: 'sub-id',
              filterJobName: 'Sub Name',
            },
          });

          expect(router.navigate).not.toHaveBeenCalled();
          expect(livecountJobsFacade.setOrClearSubJob).toHaveBeenCalledWith(setJobId, 'sub-id', 'Sub Name');
        });

        it('should not navigate to job page when job was already set as next selected job', () => {
          const setJobId = 'test-jobId';
          estimatesApi.selectedEstimateId$ = of('test-selectedEstimateId');
          jest
            .spyOn(livecountJobsFacade, 'pendingJobToSelect')
            .mockImplementation(signal({ id: setJobId } as EstimateWithCustomerId));

          livecountMessageHandler.handle({
            action: LiveCountMessageName.setJobActive,
            actionParams: {
              id: setJobId,
            },
          });

          expect(router.navigate).not.toHaveBeenCalled();
        });

        it('should navigate to set job page (without sub-job params) when job is not already selected', () => {
          jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('test-differentEstimateId'));
          jest
            .spyOn(livecountJobsFacade, 'pendingJobToSelect')
            .mockImplementation(signal({ id: 'test-nextEstimateId' } as EstimateWithCustomerId));

          livecountMessageHandler.handle({
            action: LiveCountMessageName.setJobActive,
            actionParams: {
              id: 'test-jobId',
            },
          });

          expect(router.navigate).toHaveBeenCalledWith([`/${ROUTE_PATHS.SET_JOB}/test-jobId`], {
            replaceUrl: true,
            queryParams: { subJobId: undefined, subJobName: undefined },
          });
        });

        it('should navigate to set job page (with sub-job params) when job is not already selected', () => {
          jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('test-differentEstimateId'));
          jest
            .spyOn(livecountJobsFacade, 'pendingJobToSelect')
            .mockImplementation(signal({ id: 'test-nextEstimateId' } as EstimateWithCustomerId));

          livecountMessageHandler.handle({
            action: LiveCountMessageName.setJobActive,
            actionParams: {
              id: 'test-jobId',
              filterJobId: 'sub-id',
              filterJobName: 'Sub Name',
            },
          });

          expect(router.navigate).toHaveBeenCalledWith([`/${ROUTE_PATHS.SET_JOB}/test-jobId`], {
            replaceUrl: true,
            queryParams: { subJobId: 'sub-id', subJobName: 'Sub Name' },
          });
        });
      });

      describe('if customer is not selected', () => {
        beforeEach(() => {
          jest.spyOn(customerApi, 'customerSelected').mockImplementation(signal(false));
        });

        it('should navigate to job page even if job is already selected', () => {
          // scenario of HON-15691: after closing a job in Accubid Anywhere and
          // then reopening that same job, Accubid navigates to login before it sends
          // setJobActive again. At this moment the estimate is still selected
          // because it was read from storage, but the customer is not selected -
          // the login effects had cleared that (the user is probably on the customer
          // selection page).

          const setJobId = 'test-jobId';
          jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal(setJobId));
          jest
            .spyOn(livecountJobsFacade, 'pendingJobToSelect')
            .mockImplementation(signal({ id: setJobId } as EstimateWithCustomerId));

          livecountMessageHandler.handle({
            action: LiveCountMessageName.setJobActive,
            actionParams: {
              id: setJobId,
            },
          });

          expect(router.navigate).toHaveBeenCalledWith([`/${ROUTE_PATHS.SET_JOB}/test-jobId`], {
            replaceUrl: true,
            queryParams: { subJobId: undefined, subJobName: undefined },
          });
        });
      });
    });

    describe('softDeleteTakeoffs/restoreTakeoffs', () => {
      [
        { command: LiveCountMessageName.softDeleteTakeoffsOnDrawings, expected: false } as const,
        { command: LiveCountMessageName.restoreTakeoffsOnDrawings, expected: true } as const,
      ].forEach((testCase) => {
        it(`should call setAnnotationsVisibilityByTakeoffId from annotationsFacade with isVisible ${testCase.expected} if command is ${testCase.command}`, () => {
          livecountMessageHandler.handle({
            action: testCase.command,
            actionParams: [
              {
                drawingId: 'test-drawingId',
                takeoffIds: ['test-takeoffId'],
              },
            ],
          });
          expect(annotationsFacade.setAnnotationsVisibilityByTakeoffId).toHaveBeenCalledWith(
            [
              {
                drawingId: 'test-drawingId',
                takeoffIds: ['test-takeoffId'],
              },
            ],
            testCase.expected
          );
        });
      });

      [
        { command: LiveCountMessageName.softDeleteTakeoff, expected: false } as const,
        { command: LiveCountMessageName.restoreTakeoff, expected: true } as const,
      ].forEach((testCase) => {
        it(`should call setAnnotationsVisibilityByTakeoffId from annotationsFacade with isVisible ${testCase.expected} if command is ${testCase.command}`, () => {
          drawingsFacade.selectedId$ = of('active_drawing_id');
          livecountMessageHandler.handle({
            action: testCase.command,
            actionParams: {
              takeoffId: ['test-takeoffId'],
            },
          });
          expect(annotationsFacade.setAnnotationsVisibilityByTakeoffId).toHaveBeenCalledWith(
            [
              {
                drawingId: 'active_drawing_id',
                takeoffIds: ['test-takeoffId'],
              },
            ],
            testCase.expected
          );
        });
      });

      [
        LiveCountMessageName.softDeleteTakeoff as const,
        LiveCountMessageName.softDeleteTakeoffsOnDrawings as const,
        LiveCountMessageName.restoreTakeoff as const,
        LiveCountMessageName.restoreTakeoffsOnDrawings as const,
      ].forEach((command) => {
        [null, undefined].forEach((actionParams) => {
          it(`should not call setAnnotationsVisibilityByTakeoffId from annotationsFacade for command ${command} if actionParams are ${actionParams}`, () => {
            livecountMessageHandler.handle({
              action: command,
              actionParams: actionParams,
            });
            expect(annotationsFacade.setAnnotationsVisibilityByTakeoffId).not.toHaveBeenCalled();
          });
        });
      });

      [
        LiveCountMessageName.softDeleteTakeoffsOnDrawings as const,
        LiveCountMessageName.restoreTakeoffsOnDrawings as const,
      ].forEach((command) => {
        it(`should not call setAnnotationsVisibilityByTakeoffId from annotationsFacade for command ${command} if actionParams are not array`, () => {
          livecountMessageHandler.handle({
            action: command,
            actionParams: {
              drawingId: 'test-drawingId',
              takeoffIds: 'test-takeoffId',
            } as any, // bad request
          });
          expect(annotationsFacade.setAnnotationsVisibilityByTakeoffId).not.toHaveBeenCalled();
        });
      });

      [null, undefined, 'test-takeoffId'].forEach((value) => {
        [LiveCountMessageName.softDeleteTakeoff as const, LiveCountMessageName.restoreTakeoff as const].forEach(
          (command) => {
            it(`should not call setAnnotationsVisibilityByTakeoffId from annotationsFacade and selectedId from drawingsFacade for command ${command} if actionParams are not array`, () => {
              livecountMessageHandler.handle({
                action: command,
                actionParams: {
                  takeoffId: value as any, // bad request
                },
              });

              expect(annotationsFacade.setAnnotationsVisibilityByTakeoffId).not.toHaveBeenCalled();
            });
          }
        );
      });

      it('should not call setAnnotationsVisibilityByTakeoffId from annotationsFacade if takeoffIds are invalid', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.softDeleteTakeoffsOnDrawings,
          actionParams: [
            {
              drawingId: 'test-drawingId',
              takeoffIds: ['', undefined, null],
            },
          ],
        });
        expect(annotationsFacade.setAnnotationsVisibilityByTakeoffId).not.toHaveBeenCalled();
      });

      it('should call setAnnotationsVisibilityByTakeoffId from annotationsFacade and filter invalid takeoff ids', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.softDeleteTakeoffsOnDrawings,
          actionParams: [
            {
              drawingId: 'test-drawingId-1',
              takeoffIds: ['', undefined, null],
            },
            {
              drawingId: 'test-drawingId-2',
              takeoffIds: ['', undefined, null, 'takeoffId1', 'takeoffId2'],
            },
            {
              drawingId: 'test-drawingId-3',
              takeoffIds: ['takeoffId1', 'takeoffId2', 'takeoffId3'],
            },
          ],
        });
        expect(annotationsFacade.setAnnotationsVisibilityByTakeoffId).toHaveBeenCalledWith(
          [
            {
              drawingId: 'test-drawingId-2',
              takeoffIds: ['takeoffId1', 'takeoffId2'],
            },
            {
              drawingId: 'test-drawingId-3',
              takeoffIds: ['takeoffId1', 'takeoffId2', 'takeoffId3'],
            },
          ],
          false
        );
      });

      it('should ignore drawing entries without drawingId', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.softDeleteTakeoffsOnDrawings,
          actionParams: [
            {
              drawingId: null,
              takeoffIds: ['takeoffId1'],
            },
          ],
        });

        expect(annotationsFacade.setAnnotationsVisibilityByTakeoffId).not.toHaveBeenCalled();
      });
    });

    describe('deleteMeasurement/restoreMeasurement', () => {
      [
        { command: LiveCountMessageName.deleteMeasurement, expected: false } as const,
        { command: LiveCountMessageName.restoreMeasurement, expected: true } as const,
      ].forEach((testCase) => {
        it(`should call setAnnotationsVisibilityByGroupIds from annotationsFacade with isVisible ${testCase.expected} if command is ${testCase.command}`, () => {
          livecountMessageHandler.handle({
            action: testCase.command,
            actionParams: {
              measurementIds: ['group1', 'group1'],
            },
          });
          expect(annotationsFacade.setAnnotationsVisibilityByGroupIds).toHaveBeenCalledWith(
            ['group1'],
            testCase.expected
          );
        });
      });

      [LiveCountMessageName.deleteMeasurement as const, LiveCountMessageName.restoreMeasurement as const].forEach(
        (command) => {
          [null, undefined].forEach((actionParams) => {
            it(`should not call setAnnotationsVisibilityByGroupIds from annotationsFacade for command ${command} if actionParams are ${actionParams}`, () => {
              livecountMessageHandler.handle({
                action: command,
                actionParams: actionParams,
              });
              expect(annotationsFacade.setAnnotationsVisibilityByGroupIds).not.toHaveBeenCalled();
            });
          });
        }
      );

      [LiveCountMessageName.deleteMeasurement as const, LiveCountMessageName.restoreMeasurement as const].forEach(
        (command) => {
          it(`should not call setAnnotationsVisibilityByGroupIds from annotationsFacade for command ${command} if actionParams are not array`, () => {
            livecountMessageHandler.handle({
              action: command,
              actionParams: {
                measurementIds: 'group1',
              } as any, // bad request
            });
            expect(annotationsFacade.setAnnotationsVisibilityByGroupIds).not.toHaveBeenCalled();
          });
        }
      );
    });

    describe('unlinkTakeoff', () => {
      it('should clear annotation takeoff', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.unlinkTakeoff,
          actionParams: {
            takeoffId: 'takeoffId',
            measurementId: 'groupId',
          },
        });

        expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
        expect(annotationsFacade.unlinkTakeoffs).toHaveBeenCalledWith([
          { takeoffId: 'takeoffId', measurementId: 'groupId' },
        ]);
      });

      ['next_takeoffId', null].forEach((takeoffId) => {
        it(`should call canvasManager.cancelRun with the isExternal = ${!Boolean(takeoffId)} parameter`, () => {
          jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue({
            isLinkToEstimatingStep: false,
            takeoffId: takeoffId,
          } as TakeoffInProgress);

          livecountMessageHandler.handle({
            action: LiveCountMessageName.unlinkTakeoff,
            actionParams: {
              takeoffId: 'takeoffId',
              measurementId: 'groupId',
            },
          });

          expect(canvasManager.cancelRun).toHaveBeenCalledWith(!Boolean(takeoffId));
        });
      });
    });

    describe('cancelTakeoff', () => {
      it('should call cancelRun from canvasManager and clearNextTakeoff from sharedGraphicalTakeoffApi', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.cancelTakeoff,
          actionParams: {
            takeoffId: 'test-takeoffId',
          },
        });

        expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
        expect(canvasManager.cancelRun).toHaveBeenCalledBefore(
          sharedGraphicalTakeoffApi.clearTakeoffInProgress as jest.Mock
        );
      });
    });

    describe('enableTakeoffEditing', () => {
      it('should enable canvas', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.enableTakeoffEditing,
          actionParams: '',
        });
        expect(sharedGraphicalTakeoffApi.enableTakeoffEditing).toHaveBeenCalled();
      });
    });

    describe('disableTakeoffEditing', () => {
      it('should disable canvas', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.disableTakeoffEditing,
          actionParams: '',
        });
        expect(sharedGraphicalTakeoffApi.disableTakeoffEditing).toHaveBeenCalled();
      });
    });

    describe('selectTakeoff', () => {
      it('should select annotations by takeoffId if canvas is initialized', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'isInitializedCanvasManager').mockReturnValue(true);

        livecountMessageHandler.handle({
          action: LiveCountMessageName.selectTakeoff,
          actionParams: {
            takeoffId: ['test-takeoffId1', 'test-takeoffId2'],
          },
        });

        expect(sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith({
          takeoffIds: ['test-takeoffId1', 'test-takeoffId2'],
          drawingId: undefined,
          isExternal: true,
        });
      });

      it('should not select annotations by takeoffId if canvas is not initialized', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'isInitializedCanvasManager').mockReturnValue(false);

        livecountMessageHandler.handle({
          action: LiveCountMessageName.selectTakeoff,
          actionParams: {
            takeoffId: ['test-takeoffId1', 'test-takeoffId2'],
          },
        });

        expect(sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds).not.toHaveBeenCalled();
      });
    });

    describe('filterTakeoff', () => {
      it('should do nothings if the takeoffIds from message.actionParams are not array (or empty)', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.filterTakeoff,
        } as ReceivedLiveCountMessage);

        expect(annotationsApi.updateFilterTakeoffIds).not.toHaveBeenCalled();

        livecountMessageHandler.handle({
          action: LiveCountMessageName.filterTakeoff,
          actionParams: {},
        } as ReceivedLiveCountMessage);
        expect(annotationsApi.updateFilterTakeoffIds).not.toHaveBeenCalled();
      });

      it('should filter annotations by takeoffIds on canvas', () => {
        livecountMessageHandler.handle({
          action: LiveCountMessageName.filterTakeoff,
          actionParams: {
            takeoffId: ['takeoffId1'],
          },
        });

        expect(annotationsApi.updateFilterTakeoffIds).toHaveBeenCalledWith(['takeoffId1']);
      });
    });

    describe('updateDescriptionsByTakeoffIds', () => {
      it('should update descriptions on annotations groups', () => {
        const actionParams = [
          {
            takeoffIds: ['takeoffId_1', 'takeoffId_2'],
            description: 'description-1',
          },
          {
            takeoffIds: ['takeoffId_3', 'takeoffId_4'],
            description: 'description-2',
          },
        ];
        livecountMessageHandler.handle({
          action: LiveCountMessageName.updateDescriptionsByTakeoffIds,
          actionParams,
        });

        expect(annotationsFacade.updateDescriptionsByTakeoffIds).toHaveBeenCalledWith(actionParams);
      });
    });

    describe('updateDescription', () => {
      it('should update description on annotations group', () => {
        const actionParams = {
          takeoffId: 'takeoffId_1',
          description: 'test-description',
        };

        livecountMessageHandler.handle({
          action: LiveCountMessageName.updateDescription,
          actionParams,
        });

        expect(annotationsFacade.updateDescriptionsByTakeoffIds).toHaveBeenCalledWith([
          { description: actionParams.description, takeoffIds: [actionParams.takeoffId] },
        ]);
      });
    });

    describe('rejectDrawingDelete', () => {
      it('should restore deleted drawing', () => {
        const actionParams = {
          drawingId: 'drawingId',
          message: 'test-message',
        };

        livecountMessageHandler.handle({
          action: LiveCountMessageName.rejectDrawingDelete,
          actionParams,
        });

        expect(drawingsFacade.restoreDrawing).toHaveBeenCalledWith(actionParams.drawingId, actionParams.message);
      });
    });

    describe('refresh', () => {
      describe('drawings', () => {
        it('should not reload drawings if type of actionParams is not "drawings"', () => {
          const actionParams = {
            type: RefreshType.Unknown,
          };

          livecountMessageHandler.handle({
            action: LiveCountMessageName.refresh,
            actionParams,
          });

          expect(drawingsFacade.refreshDrawings).not.toHaveBeenCalled();
        });

        it('should not reload drawings if is not selected a estimate', () => {
          const actionParams = {
            type: RefreshType.Drawings,
          };

          estimatesApi.selectedEstimateId$ = of(null);

          livecountMessageHandler.handle({
            action: LiveCountMessageName.refresh,
            actionParams,
          });

          expect(drawingsFacade.refreshDrawings).not.toHaveBeenCalled();
        });

        it('should reload drawings if type of actionParams is "drawings"', () => {
          const actionParams = {
            type: RefreshType.Drawings,
          };

          estimatesApi.selectedEstimateId$ = of('selectedEstimateId-test');

          livecountMessageHandler.handle({
            action: LiveCountMessageName.refresh,
            actionParams,
          });

          expect(drawingsFacade.refreshDrawings).toHaveBeenCalledWith('selectedEstimateId-test');
        });
      });
    });

    it('should log warning if action is not supported', () => {
      const unsupportedMessage = {
        action: 'unsupported_action',
      };

      livecountMessageHandler.handle(unsupportedMessage as any);

      expect(TestBed.inject(Logger).warn).toHaveBeenCalledWith('handler not implemented', unsupportedMessage);
    });
  });
});
