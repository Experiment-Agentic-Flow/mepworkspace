import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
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
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, EstimateWithCustomerId, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { SharedGraphicalTakeoffApi, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, NEVER, Observable, of } from 'rxjs';
import { ROUTE_PATHS } from '../../app.constants';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { ReceivedNotificationMessage, RefreshType } from './models/notification-message';
import { NotificationsHandler } from './notifications.handler';

describe('NotificationsHandler', () => {
  let annotationsFacade: AnnotationsFacade;
  let canvasManager: CanvasManager;
  let customerFacade: CustomerFacade;
  let detachedWindowService: DetachedWindowService;
  let drawingsFacade: DrawingsFacade;
  let estimatesFacade: EstimatesFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let layersFacade: LayersFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let notificationsHandler: NotificationsHandler;
  let router: Router;
  let stylesFacade: StylesFacade;
  let annotationsApi: AnnotationsApi;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      updateFilterTakeoffIds: jest.fn().mockName('updateFilterTakeoffIds'),
    });

    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    customerFacade = MockService(CustomerFacade);
    spyOnAllFunctions(customerFacade);
    customerFacade.customerSelected$ = of(false);

    drawingsFacade = MockService(DrawingsFacade);
    drawingsFacade.selectedId$ = EMPTY;
    spyOnAllFunctions(drawingsFacade);

    estimatesFacade = MockService(EstimatesFacade);
    spyOnAllFunctions(estimatesFacade);
    estimatesFacade.selectedEstimate$ = NEVER;
    estimatesFacade.nextEstimate$ = NEVER;
    estimatesFacade.selectedEstimateId$ = NEVER;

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

    notificationsHandler = TestBed.configureTestingModule({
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
        { provide: CustomerFacade, useValue: customerFacade },
        { provide: DetachedWindowService, useValue: detachedWindowService },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: LayersFacade, useValue: layersFacade },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: Router, useValue: router },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: StylesFacade, useValue: stylesFacade },
      ],
    }).inject(NotificationsHandler);
  });

  describe('handle', () => {
    describe('addTakeoff', () => {
      beforeEach(() => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'isInitializedCanvasManager$', 'get').mockReturnValue(of(true));
        (router.isActive as jest.Mock).mockReturnValue(true);
      });

      it('should set connectedLine tool if takeoffMode is Length', () => {
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.addTakeoff,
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
          canDraw: true,
        });
      });

      it('should set pointGroup tool if takeoffMode is Count', () => {
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.addTakeoff,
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
          canDraw: true,
        });
      });

      it('should throw if takeoffMode is unknown', () => {
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.addTakeoff,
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

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.addTakeoff,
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
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.addTakeoff,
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

          notificationsHandler.handle({
            action: NOTIFICATION_COMMANDS.addTakeoff,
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
          notificationsHandler.handle({
            action: NOTIFICATION_COMMANDS.addTakeoff,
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

          notificationsHandler.handle({
            action: NOTIFICATION_COMMANDS.addTakeoff,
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

          notificationsHandler.handle({
            action: NOTIFICATION_COMMANDS.addTakeoff,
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

            notificationsHandler.handle({
              action: NOTIFICATION_COMMANDS.addTakeoff,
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

            notificationsHandler.handle({
              action: NOTIFICATION_COMMANDS.addTakeoff,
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

            notificationsHandler.handle({
              action: NOTIFICATION_COMMANDS.addTakeoff,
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

            notificationsHandler.handle({
              action: NOTIFICATION_COMMANDS.addTakeoff,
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

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.addTakeoff,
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
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateAccessToken,
          actionParams: {
            accessToken: 'test-accessToken',
          },
        });

        expect(mepAuthenticateFacade.updateAccessToken).toHaveBeenCalledWith('test-accessToken');
      });
    });

    describe('updateJob', () => {
      it('should not update job if id for update does not match the selectedEstimateId because selectedEstimate has not yet been set in state', () => {
        const selectedEstimate = {
          id: 'job_id',
          name: 'job_name',
          industry: DiscriminatorIndustry.Electrical,
          measurementSystem: MeasurementSystem.UsScale,
        } as Estimate;

        estimatesFacade.selectedEstimate$ = of(selectedEstimate);

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateJob,
          actionParams: {
            id: 'updated_job_id',
            name: 'updated_job_name',
            industry: 'Electrical',
            systemOfMeasurement: 'Imperial',
          },
        });

        expect(estimatesFacade.updateSelectedEstimate).not.toHaveBeenCalled();
      });

      it('should update job if id for update does match the selectedEstimateId because selectedEstimate has been set in state', () => {
        const selectedEstimate = {
          id: 'job_id',
          name: 'job_name',
          industry: DiscriminatorIndustry.Electrical,
          measurementSystem: MeasurementSystem.UsScale,
        } as Estimate;

        estimatesFacade.selectedEstimate$ = of(selectedEstimate);

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateJob,
          actionParams: {
            id: 'job_id',
            name: 'updated_job_name',
            industry: 'Electrical',
            systemOfMeasurement: 'Imperial',
          },
        });

        expect(estimatesFacade.updateSelectedEstimate).toHaveBeenCalled();
      });

      it('should update job when selectedEstimate$ emits a job with same id as the id parameter of update method', () => {
        const job = {
          id: 'job_id',
          name: 'job_name',
          industry: DiscriminatorIndustry.Electrical,
          measurementSystem: MeasurementSystem.UsScale,
        } as Estimate;
        const updatedJob = {
          id: 'updated_job_id',
          name: 'job_name',
          industry: DiscriminatorIndustry.Electrical,
          measurementSystem: MeasurementSystem.UsScale,
        } as Estimate;

        let selectedJob$ = new BehaviorSubject(job);
        estimatesFacade.selectedEstimate$ = selectedJob$;

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateJob,
          actionParams: {
            id: 'updated_job_id',
            name: 'updated_job_name',
            industry: 'Electrical',
            systemOfMeasurement: 'Imperial',
          },
        });

        expect(estimatesFacade.updateSelectedEstimate).not.toHaveBeenCalled();

        selectedJob$.next(updatedJob);

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateJob,
          actionParams: {
            id: 'updated_job_id',
            name: 'updated_job_name',
            industry: 'Electrical',
            systemOfMeasurement: 'Imperial',
          },
        });

        expect(estimatesFacade.updateSelectedEstimate).toHaveBeenCalled();
      });

      it('should do nothing if the job is not changed', () => {
        const estimate = {
          id: 'job_id',
          name: 'job_name',
          industry: DiscriminatorIndustry.Electrical,
          measurementSystem: MeasurementSystem.UsScale,
        } as Estimate;

        estimatesFacade.selectedEstimate$ = of(estimate);

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateJob,
          actionParams: {
            id: 'job_id',
            name: 'job_name',
            industry: 'Electrical',
            systemOfMeasurement: 'Imperial',
          },
        });

        expect(estimatesFacade.updateSelectedEstimate).not.toHaveBeenCalled();
      });

      it('should update job if its name is changed', () => {
        const estimate = {
          id: 'job_id',
          name: 'estimate_name',
          industry: DiscriminatorIndustry.Electrical,
          measurementSystem: MeasurementSystem.UsScale,
        } as Estimate;

        estimatesFacade.selectedEstimate$ = of(estimate);

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateJob,
          actionParams: {
            id: 'job_id',
            name: 'job_name_updated',
            industry: 'Electrical',
            systemOfMeasurement: 'Imperial',
          },
        });

        expect(estimatesFacade.updateSelectedEstimate).toHaveBeenCalledWith({
          id: 'job_id',
          name: 'job_name_updated',
          industry: DiscriminatorIndustry.Electrical.toString(),
          measurementSystem: MeasurementSystem.UsScale.toString(),
        } as Estimate);
      });

      it('should update job if its industry is changed', () => {
        const estimate = {
          id: 'job_id',
          name: 'job_name',
          industry: DiscriminatorIndustry.Electrical,
          measurementSystem: MeasurementSystem.UsScale,
        } as Estimate;

        estimatesFacade.selectedEstimate$ = of(estimate);

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateJob,
          actionParams: {
            id: 'job_id',
            name: 'job_name',
            industry: 'Mechanical',
            systemOfMeasurement: 'Imperial',
          },
        });

        expect(estimatesFacade.updateSelectedEstimate).toHaveBeenCalledWith({
          id: 'job_id',
          name: 'job_name',
          industry: DiscriminatorIndustry.Mechanical.toString(),
          measurementSystem: MeasurementSystem.UsScale.toString(),
        } as Estimate);
      });

      it('should update job if its measurement system is changed', () => {
        const estimate = {
          id: 'job_id',
          name: 'job_name',
          industry: DiscriminatorIndustry.Electrical,
          measurementSystem: MeasurementSystem.UsScale,
        } as Estimate;

        estimatesFacade.selectedEstimate$ = of(estimate);

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateJob,
          actionParams: {
            id: 'job_id',
            name: 'job_name',
            industry: 'Electrical',
            systemOfMeasurement: 'Not_Imperial',
          },
        });

        expect(estimatesFacade.updateSelectedEstimate).toHaveBeenCalledWith({
          id: 'job_id',
          name: 'job_name',
          industry: DiscriminatorIndustry.Electrical.toString(),
          measurementSystem: MeasurementSystem.MetricScale.toString(),
        } as Estimate);
      });
    });

    describe('setDrawingActive', () => {
      it('should select drawing', () => {
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.setDrawingActive,
          actionParams: {
            drawingId: 'test-drawingId',
          },
        });

        expect(drawingsFacade.selectDrawing).toHaveBeenCalledWith('test-drawingId');
      });
    });

    describe('setJobActive', () => {
      it('should navigate to job page with job id as parameter', () => {
        estimatesFacade.selectedEstimateId$ = of('test-selectedEstimateId');
        estimatesFacade.nextEstimate$ = of({ id: 'test-nextEstimateId' } as EstimateWithCustomerId);

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.setJobActive,
          actionParams: {
            id: 'test-jobId',
          },
        });

        expect(router.navigate).toHaveBeenCalledWith([`/${ROUTE_PATHS.SET_JOB}/test-jobId`], { replaceUrl: true });
      });

      describe('if customer is selected', () => {
        beforeEach(() => {
          customerFacade.customerSelected$ = of(true);
        });

        it('should not navigate to job page when job is already selected', () => {
          const setJobId = 'test-jobId';
          estimatesFacade.selectedEstimateId$ = of(setJobId);
          estimatesFacade.nextEstimate$ = of(null);

          notificationsHandler.handle({
            action: NOTIFICATION_COMMANDS.setJobActive,
            actionParams: {
              id: setJobId,
            },
          });

          expect(router.navigate).not.toHaveBeenCalled();
        });

        it('should not navigate to job page when job was already set as next selected job', () => {
          const setJobId = 'test-jobId';
          estimatesFacade.selectedEstimateId$ = of('test-selectedEstimateId');
          estimatesFacade.nextEstimate$ = of({ id: setJobId } as EstimateWithCustomerId);

          notificationsHandler.handle({
            action: NOTIFICATION_COMMANDS.setJobActive,
            actionParams: {
              id: setJobId,
            },
          });

          expect(router.navigate).not.toHaveBeenCalled();
        });
      });

      describe('if customer is not selected', () => {
        beforeEach(() => {
          customerFacade.customerSelected$ = of(false);
        });

        it('should navigate to job page even if job is already selected', () => {
          // scenario of HON-15691: after closing a job in Accubid Anywhere and
          // then reopening that same job, Accubid navigates to login before it sends
          // setJobActive again. At this moment the estimate is still selected
          // because it was read from storage, but the customer is not selected -
          // the login effects had cleared that (the user is probably on the customer
          // selection page).

          const setJobId = 'test-jobId';
          estimatesFacade.selectedEstimateId$ = of(setJobId);
          estimatesFacade.nextEstimate$ = of({ id: setJobId } as EstimateWithCustomerId);

          notificationsHandler.handle({
            action: NOTIFICATION_COMMANDS.setJobActive,
            actionParams: {
              id: setJobId,
            },
          });

          expect(router.navigate).toHaveBeenCalledWith([`/${ROUTE_PATHS.SET_JOB}/test-jobId`], { replaceUrl: true });
        });
      });

      it('should set next subJob, if given filterJobId', () => {
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.setJobActive,
          actionParams: {
            id: 'estimate-id',
            filterJobId: 'sub-id',
            filterJobName: 'Sub Name',
          },
        });
        expect(estimatesFacade.setNextSubJob).toHaveBeenCalledWith('estimate-id', { id: 'sub-id', name: 'Sub Name' });
        expect(estimatesFacade.clearSelectedSubJob).not.toHaveBeenCalled();
      });

      it('should clear selected subJob, if NOT given filterJobId', () => {
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.setJobActive,
          actionParams: {
            id: 'estimate-id',
          },
        });
        expect(estimatesFacade.setNextSubJob).not.toHaveBeenCalled();
        expect(estimatesFacade.clearSelectedSubJob).toHaveBeenCalled();
      });
    });

    describe('softDeleteTakeoffs/restoreTakeoffs', () => {
      [
        { command: NOTIFICATION_COMMANDS.softDeleteTakeoffsOnDrawings, expected: false } as const,
        { command: NOTIFICATION_COMMANDS.restoreTakeoffsOnDrawings, expected: true } as const,
      ].forEach((testCase) => {
        it(`should call setAnnotationsVisibilityByTakeoffId from annotationsFacade with isVisible ${testCase.expected} if command is ${testCase.command}`, () => {
          notificationsHandler.handle({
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
        { command: NOTIFICATION_COMMANDS.softDeleteTakeoff, expected: false } as const,
        { command: NOTIFICATION_COMMANDS.restoreTakeoff, expected: true } as const,
      ].forEach((testCase) => {
        it(`should call setAnnotationsVisibilityByTakeoffId from annotationsFacade with isVisible ${testCase.expected} if command is ${testCase.command}`, () => {
          drawingsFacade.selectedId$ = of('active_drawing_id');
          notificationsHandler.handle({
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
        NOTIFICATION_COMMANDS.softDeleteTakeoff as const,
        NOTIFICATION_COMMANDS.softDeleteTakeoffsOnDrawings as const,
        NOTIFICATION_COMMANDS.restoreTakeoff as const,
        NOTIFICATION_COMMANDS.restoreTakeoffsOnDrawings as const,
      ].forEach((command) => {
        [null, undefined].forEach((actionParams) => {
          it(`should not call setAnnotationsVisibilityByTakeoffId from annotationsFacade for command ${command} if actionParams are ${actionParams}`, () => {
            notificationsHandler.handle({
              action: command,
              actionParams: actionParams,
            });
            expect(annotationsFacade.setAnnotationsVisibilityByTakeoffId).not.toHaveBeenCalled();
          });
        });
      });

      [
        NOTIFICATION_COMMANDS.softDeleteTakeoffsOnDrawings as const,
        NOTIFICATION_COMMANDS.restoreTakeoffsOnDrawings as const,
      ].forEach((command) => {
        it(`should not call setAnnotationsVisibilityByTakeoffId from annotationsFacade for command ${command} if actionParams are not array`, () => {
          notificationsHandler.handle({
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
        [NOTIFICATION_COMMANDS.softDeleteTakeoff as const, NOTIFICATION_COMMANDS.restoreTakeoff as const].forEach(
          (command) => {
            it(`should not call setAnnotationsVisibilityByTakeoffId from annotationsFacade and selectedId from drawingsFacade for command ${command} if actionParams are not array`, () => {
              notificationsHandler.handle({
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
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.softDeleteTakeoffsOnDrawings,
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
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.softDeleteTakeoffsOnDrawings,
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
    });

    describe('deleteMeasurement/restoreMeasurement', () => {
      [
        { command: NOTIFICATION_COMMANDS.deleteMeasurement, expected: false } as const,
        { command: NOTIFICATION_COMMANDS.restoreMeasurement, expected: true } as const,
      ].forEach((testCase) => {
        it(`should call setAnnotationsVisibilityByGroupIds from annotationsFacade with isVisible ${testCase.expected} if command is ${testCase.command}`, () => {
          notificationsHandler.handle({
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

      [NOTIFICATION_COMMANDS.deleteMeasurement as const, NOTIFICATION_COMMANDS.restoreMeasurement as const].forEach(
        (command) => {
          [null, undefined].forEach((actionParams) => {
            it(`should not call setAnnotationsVisibilityByGroupIds from annotationsFacade for command ${command} if actionParams are ${actionParams}`, () => {
              notificationsHandler.handle({
                action: command,
                actionParams: actionParams,
              });
              expect(annotationsFacade.setAnnotationsVisibilityByGroupIds).not.toHaveBeenCalled();
            });
          });
        }
      );

      [NOTIFICATION_COMMANDS.deleteMeasurement as const, NOTIFICATION_COMMANDS.restoreMeasurement as const].forEach(
        (command) => {
          it(`should not call setAnnotationsVisibilityByGroupIds from annotationsFacade for command ${command} if actionParams are not array`, () => {
            notificationsHandler.handle({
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
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.unlinkTakeoff,
          actionParams: {
            takeoffId: 'takeoffId',
            measurementId: 'groupId',
          },
        });

        expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
        expect(annotationsFacade.unlinkTakeoffs).toHaveBeenCalledWith([{ takeoffId: 'takeoffId', groupId: 'groupId' }]);
      });

      ['next_takeoffId', null].forEach((takeoffId) => {
        it(`should call canvasManager.cancelRun with the isExternal = ${!Boolean(takeoffId)} parameter`, () => {
          jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue({
            isLinkToEstimatingStep: false,
            takeoffId: takeoffId,
          } as TakeoffInProgress);

          notificationsHandler.handle({
            action: NOTIFICATION_COMMANDS.unlinkTakeoff,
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
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.cancelTakeoff,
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
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.enableTakeoffEditing,
          actionParams: '',
        });
        expect(sharedGraphicalTakeoffApi.enableTakeoffEditing).toHaveBeenCalled();
      });
    });

    describe('disableTakeoffEditing', () => {
      it('should disable canvas', () => {
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.disableTakeoffEditing,
          actionParams: '',
        });
        expect(sharedGraphicalTakeoffApi.disableTakeoffEditing).toHaveBeenCalled();
      });
    });

    describe('selectTakeoff', () => {
      it('should select annotations by takeoffId if canvas is initialized', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'isInitializedCanvasManager').mockReturnValue(true);

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.selectTakeoff,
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

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.selectTakeoff,
          actionParams: {
            takeoffId: ['test-takeoffId1', 'test-takeoffId2'],
          },
        });

        expect(sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds).not.toHaveBeenCalled();
      });
    });

    describe('filterTakeoff', () => {
      it('should do nothings if the takeoffIds from message.actionParams are not array (or empty)', () => {
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.filterTakeoff,
        } as ReceivedNotificationMessage);

        expect(annotationsApi.updateFilterTakeoffIds).not.toHaveBeenCalled();

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.filterTakeoff,
          actionParams: {},
        } as ReceivedNotificationMessage);
        expect(annotationsApi.updateFilterTakeoffIds).not.toHaveBeenCalled();
      });

      it('should filter annotations by takeoffIds on canvas', () => {
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.filterTakeoff,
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
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateDescriptionsByTakeoffIds,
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

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateDescription,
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

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.rejectDrawingDelete,
          actionParams,
        });

        expect(drawingsFacade.restoreDrawing).toHaveBeenCalledWith(actionParams.drawingId);
      });
    });

    describe('refresh', () => {
      describe('drawings', () => {
        it('should not reload drawings if type of actionParams is not "drawings"', () => {
          const actionParams = {
            type: RefreshType.Unknown,
          };

          notificationsHandler.handle({
            action: NOTIFICATION_COMMANDS.refresh,
            actionParams,
          });

          expect(drawingsFacade.refreshDrawings).not.toHaveBeenCalled();
        });

        it('should not reload drawings if is not selected a estimate', () => {
          const actionParams = {
            type: RefreshType.Drawings,
          };

          estimatesFacade.selectedEstimateId$ = of(null);

          notificationsHandler.handle({
            action: NOTIFICATION_COMMANDS.refresh,
            actionParams,
          });

          expect(drawingsFacade.refreshDrawings).not.toHaveBeenCalled();
        });

        it('should reload drawings if type of actionParams is "drawings"', () => {
          const actionParams = {
            type: RefreshType.Drawings,
          };

          estimatesFacade.selectedEstimateId$ = of('selectedEstimateId-test');

          notificationsHandler.handle({
            action: NOTIFICATION_COMMANDS.refresh,
            actionParams,
          });

          expect(drawingsFacade.refreshDrawings).toHaveBeenCalledWith('selectedEstimateId-test');
        });
      });
    });
  });
});
