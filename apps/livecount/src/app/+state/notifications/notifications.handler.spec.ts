import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimates/model';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { NEVER, of } from 'rxjs';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { NotificationsHandler } from './notifications.handler';

describe('NotificationsHandler', () => {
  let notificationsHandler: NotificationsHandler;
  let estimatesFacade: EstimatesFacade;

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade);
    spyOnAllFunctions(estimatesFacade);
    estimatesFacade.allEstimates$ = NEVER;

    notificationsHandler = TestBed.configureTestingModule({
      providers: [{ provide: EstimatesFacade, useValue: estimatesFacade }, provideMockStore({})],
    }).inject(NotificationsHandler);
  });

  describe('handle', () => {
    describe('addTakeoff', () => {
      it('TODO implement', () => {
        spyOn(console, 'warn');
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
        expect(console.warn).toHaveBeenCalledWith('addTakeoff handler not implemented', {
          takeoffId: 'test-takeoffId',
          takeoffMode: 'Length',
          drawingId: 'test-drawingId',
          layerId: 'test-layerId',
          layerName: 'Test Layer Name',
        });
      });
    });

    describe('updateJob', () => {
      it('should do nothing if estimates are not loaded', () => {
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateJob,
          actionParams: {
            id: 'job-id',
            name: 'job_name',
            industry: 'Electrical',
            systemOfMeasurement: 'Imperial',
          },
        });

        expect(estimatesFacade.editEstimate).not.toHaveBeenCalled();
      });

      it('should do nothing if the job is not found by Id', () => {
        const estimate = {
          id: 'estimate-id',
          name: 'estimate_name',
          industry: DiscriminatorIndustry.Electrical,
          measurementSystem: MeasurementSystem.UsScale,
        } as Estimate;

        estimatesFacade.allEstimates$ = of([estimate]);

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateJob,
          actionParams: {
            id: 'job_id',
            name: 'job_name_updated',
            industry: 'Electrical',
            systemOfMeasurement: 'Imperial',
          },
        });

        estimatesFacade.allEstimates$.lift;
        expect(estimatesFacade.editEstimate).not.toHaveBeenCalled();
      });

      it('should do nothing if the job is not changed', () => {
        const estimate = {
          id: 'job_id',
          name: 'job_name',
          industry: DiscriminatorIndustry.Electrical,
          measurementSystem: MeasurementSystem.UsScale,
        } as Estimate;

        estimatesFacade.allEstimates$ = of([estimate]);

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateJob,
          actionParams: {
            id: 'job_id',
            name: 'job_name',
            industry: 'Electrical',
            systemOfMeasurement: 'Imperial',
          },
        });

        expect(estimatesFacade.editEstimate).not.toHaveBeenCalled();
      });

      it('should update job if its name is changed', () => {
        const estimate = {
          id: 'job_id',
          name: 'estimate_name',
          industry: DiscriminatorIndustry.Electrical,
          measurementSystem: MeasurementSystem.UsScale,
        } as Estimate;

        estimatesFacade.allEstimates$ = of([estimate]);

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateJob,
          actionParams: {
            id: 'job_id',
            name: 'job_name_updated',
            industry: 'Electrical',
            systemOfMeasurement: 'Imperial',
          },
        });

        expect(estimatesFacade.editEstimate).toHaveBeenCalledWith({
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

        estimatesFacade.allEstimates$ = of([estimate]);

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateJob,
          actionParams: {
            id: 'job_id',
            name: 'job_name',
            industry: 'Mechanical',
            systemOfMeasurement: 'Imperial',
          },
        });

        expect(estimatesFacade.editEstimate).toHaveBeenCalledWith({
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

        estimatesFacade.allEstimates$ = of([estimate]);

        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.updateJob,
          actionParams: {
            id: 'job_id',
            name: 'job_name',
            industry: 'Electrical',
            systemOfMeasurement: 'Not_Imperial',
          },
        });

        expect(estimatesFacade.editEstimate).toHaveBeenCalledWith({
          id: 'job_id',
          name: 'job_name',
          industry: DiscriminatorIndustry.Electrical.toString(),
          measurementSystem: MeasurementSystem.MetricScale.toString(),
        } as Estimate);
      });
    });
  });
});
