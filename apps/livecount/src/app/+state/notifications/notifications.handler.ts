import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { MeasurementSystem } from '@hcworkspace/shared/estimates/model';
import { map, take } from 'rxjs/operators';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { NotificationMessage } from './models/notification-message';

@Injectable({
  providedIn: 'root',
})
export class NotificationsHandler {
  constructor(private estimatesFacade: EstimatesFacade) {}

  handle(message: NotificationMessage) {
    switch (message.action) {
      case NOTIFICATION_COMMANDS.addTakeoff: {
        const { takeoffId, takeoffMode, drawingId, systemId, systemName } = message.actionParams;
        this.addTakeoff(takeoffId, takeoffMode, drawingId, systemId, systemName);
        break;
      }
      case NOTIFICATION_COMMANDS.updateJob: {
        const { id, name, systemOfMeasurement, industry } = message.actionParams;
        this.updateJob(id, name, systemOfMeasurement, industry);
        break;
      }
      default: {
        console.warn('handler not implemented', message);
        break;
      }
    }
  }

  private addTakeoff(takeoffId: string, takeoffMode: string, drawingId: string, layerId: string, layerName: string) {
    console.warn('addTakeoff handler not implemented', {
      takeoffId,
      takeoffMode,
      drawingId,
      layerId,
      layerName,
    });
  }

  private updateJob(id: string, name: string, systemOfMeasurement: string, industry: string) {
    const estimate$ = this.estimatesFacade.allEstimates$.pipe(
      map((estimates) => estimates.find((estimate) => estimate.id === id))
    );

    estimate$.pipe(take(1)).subscribe((estimate) => {
      const measurementSystem =
        systemOfMeasurement === 'Imperial' ? MeasurementSystem.UsScale : MeasurementSystem.MetricScale;
      const industryEnum: DiscriminatorIndustry = DiscriminatorIndustry[industry];

      if (estimate) {
        const anyChanges =
          estimate.name !== name ||
          estimate.industry !== industryEnum ||
          estimate.measurementSystem !== measurementSystem;

        if (anyChanges) {
          estimate.name = name;
          estimate.industry = industryEnum;
          estimate.measurementSystem = measurementSystem;

          this.estimatesFacade.editEstimate(estimate);
        }
      }
    });
  }
}
