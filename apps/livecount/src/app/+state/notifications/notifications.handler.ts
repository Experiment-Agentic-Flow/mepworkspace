import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { DescriptionByTakeoffIds, TakeOffIdsByDrawingId } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  ActiveCanvasService,
  CanvasManager,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { ToolsProvider } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { combineLatest } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { ROUTE_PATHS } from '../../app.constants';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { ReceivedNotificationMessage, RefreshType } from './models/notification-message';

@Injectable({
  providedIn: 'root',
})
export class NotificationsHandler {
  constructor(
    private activeCanvasService: ActiveCanvasService,
    private annotationsFacade: AnnotationsFacade,
    private canvasManager: CanvasManager,
    private customerFacade: CustomerFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private graphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private layersFacade: LayersFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router,
    private stylesFacade: StylesFacade,
    private toolsProvider: ToolsProvider,
    private detachedWindowService: DetachedWindowService,
    // TODO use API from graphical-takeoff-framework
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {}

  handle(message: ReceivedNotificationMessage) {
    if (this.detachedWindowService.isThisWindowDetached()) {
      return;
    }
    switch (message.action) {
      case NOTIFICATION_COMMANDS.addTakeoff: {
        const { takeoffId, takeoffMode, drawingId, systemId, systemName } = message.actionParams;

        this.activeCanvasService.initializedCanvasManager$
          .pipe(
            filter((data) => data),
            take(1)
          )
          .subscribe(() => {
            try {
              this.drawingsFacade.selectDrawing(drawingId);
              this.addTakeoff(takeoffId, takeoffMode, drawingId, systemId, systemName);
            } catch (error) {
              console.error(error);
            }
          });

        if (!this.isGraphicalTakeoffActiveRoute()) {
          this.router.navigate(['/' + ROUTE_PATHS.GRAPHICAL_TAKEOFF], { replaceUrl: true });
        }

        break;
      }
      case NOTIFICATION_COMMANDS.cancelTakeoff: {
        const { takeoffId } = message.actionParams;

        this.cancelTakeoff(takeoffId);
        break;
      }
      case NOTIFICATION_COMMANDS.enableTakeoffEditing: {
        this.activeCanvasService.enableTakeoffEditing();
        return;
      }
      case NOTIFICATION_COMMANDS.disableTakeoffEditing: {
        this.activeCanvasService.disableTakeoffEditing();
        return;
      }
      case NOTIFICATION_COMMANDS.updateAccessToken: {
        const { accessToken } = message.actionParams;
        this.mepAuthenticateFacade.updateAccessToken(accessToken);
        break;
      }
      case NOTIFICATION_COMMANDS.updateJob: {
        const { id, name, systemOfMeasurement, industry } = message.actionParams;
        this.updateJob(id, name, systemOfMeasurement, industry);
        break;
      }
      case NOTIFICATION_COMMANDS.setDrawingActive: {
        const { drawingId } = message.actionParams;
        this.drawingsFacade.selectDrawing(drawingId);
        break;
      }
      case NOTIFICATION_COMMANDS.setJobActive: {
        const { id, filterJobId, filterJobName } = message.actionParams;
        this.setJobActive(id, filterJobId, filterJobName);
        break;
      }
      case NOTIFICATION_COMMANDS.softDeleteTakeoffsOnDrawings: {
        if (!message.actionParams || !Array.isArray(message.actionParams)) {
          return;
        }
        this.setAnnotationsVisibilityByTakeoffIds(message.actionParams, false);
        break;
      }
      case NOTIFICATION_COMMANDS.softDeleteTakeoff: {
        if (!message.actionParams || !Array.isArray(message.actionParams.takeoffId)) {
          return;
        }

        const takeoffIds: string[] = message.actionParams.takeoffId;
        this.setAnnotationsVisibilityForActiveDrawing(takeoffIds, false);
        break;
      }
      case NOTIFICATION_COMMANDS.restoreTakeoffsOnDrawings: {
        if (!message.actionParams || !Array.isArray(message.actionParams)) {
          return;
        }

        this.setAnnotationsVisibilityByTakeoffIds(message.actionParams, true);
        break;
      }
      case NOTIFICATION_COMMANDS.restoreTakeoff: {
        if (!message.actionParams || !Array.isArray(message.actionParams.takeoffId)) {
          return;
        }

        const takeoffIds: string[] = message.actionParams.takeoffId;
        this.setAnnotationsVisibilityForActiveDrawing(takeoffIds, true);
        break;
      }
      case NOTIFICATION_COMMANDS.unlinkTakeoff: {
        const takeoffId = message.actionParams.takeoffId,
          groupId = message.actionParams.measurementId;

        this.canvasManager.cancelRun(!Boolean(this.graphicalTakeoffApi.nextTakeoff?.takeoffId));
        this.annotationsFacade.unlinkTakeoffs([{ takeoffId, groupId }]);
        break;
      }
      case NOTIFICATION_COMMANDS.selectTakeoff: {
        const takeoffIds: string[] = message.actionParams.takeoffId;

        if (this.activeCanvasService.isInitializedCanvasManager) {
          //TODO use API from graphical-takeoff-framework
          this.sharedGraphicalTakeoffFacade.selectAnnotationsByTakeoffIds(takeoffIds, true);
        }
        break;
      }
      case NOTIFICATION_COMMANDS.filterTakeoff: {
        if (!message.actionParams || !Array.isArray(message.actionParams.takeoffId)) {
          return;
        }

        const takeoffIds: string[] = message.actionParams.takeoffId;

        this.canvasManager.filterAnnotationsByTakeoffIds(takeoffIds);
        break;
      }
      case NOTIFICATION_COMMANDS.updateDescriptionsByTakeoffIds: {
        this.annotationsFacade.updateDescriptionsByTakeoffIds(message.actionParams);
        break;
      }
      case NOTIFICATION_COMMANDS.updateDescription: {
        const descriptionByTakeoffIds: DescriptionByTakeoffIds[] = [
          { description: message.actionParams.description, takeoffIds: [message.actionParams.takeoffId] },
        ];
        this.annotationsFacade.updateDescriptionsByTakeoffIds(descriptionByTakeoffIds);
        break;
      }
      case NOTIFICATION_COMMANDS.deleteMeasurement: {
        if (!message.actionParams || !Array.isArray(message.actionParams.measurementIds)) {
          return;
        }

        this.setAnnotationsVisibilityByGroupIds(message.actionParams.measurementIds, false);

        break;
      }
      case NOTIFICATION_COMMANDS.restoreMeasurement: {
        if (!message.actionParams || !Array.isArray(message.actionParams.measurementIds)) {
          return;
        }

        this.setAnnotationsVisibilityByGroupIds(message.actionParams.measurementIds, true);

        break;
      }
      case NOTIFICATION_COMMANDS.rejectDrawingDelete: {
        this.drawingsFacade.restoreDrawing(message.actionParams.drawingId);
        break;
      }
      case NOTIFICATION_COMMANDS.refresh: {
        if (message.actionParams.type === RefreshType.Drawings) {
          this.estimatesFacade.selectedEstimateId$
            .pipe(
              filter((selectedEstimateId) => Boolean(selectedEstimateId)),
              take(1)
            )
            .subscribe((estimateId) => {
              this.drawingsFacade.refreshDrawings(estimateId);
            });
        }

        break;
      }
      default: {
        console.warn('handler not implemented', message);
        break;
      }
    }
  }

  private setJobActive(id: string, subJobId: string, subJobName: string) {
    if (subJobId) {
      const subJob = { id: subJobId, name: subJobName };
      this.estimatesFacade.setNextSubJob(id, subJob);
    } else {
      this.estimatesFacade.clearSelectedSubJob();
    }

    combineLatest([
      this.estimatesFacade.nextEstimate$,
      this.estimatesFacade.selectedEstimateId$,
      this.customerFacade.customerSelected$,
    ])
      .pipe(take(1))
      .subscribe(([nextSelectedEstimate, selectedEstimateId, customerSelected]) => {
        const alreadySetJob = nextSelectedEstimate?.id === id || selectedEstimateId === id;
        if (!alreadySetJob || !customerSelected) {
          this.router.navigate([`/${ROUTE_PATHS.SET_JOB}/${id}`], { replaceUrl: true });
        }
      });
  }

  private cancelTakeoff(takeoffId: string) {
    this.canvasManager.cancelRun(takeoffId !== null);

    // this is needed for cancelling when user is linking existing takeoff and no tool is active
    this.graphicalTakeoffApi.clearNextTakeoff();
  }

  private setAnnotationsVisibilityForActiveDrawing(takeoffIds: string[], isVisible: boolean) {
    this.drawingsFacade.selectedId$.pipe(take(1)).subscribe((drawingId) => {
      const drawingWithTakeOffIds: TakeOffIdsByDrawingId[] = [
        {
          drawingId,
          takeoffIds,
        },
      ];
      this.setAnnotationsVisibilityByTakeoffIds(drawingWithTakeOffIds, isVisible);
    });
  }

  private setAnnotationsVisibilityByTakeoffIds(drawingWithTakeOffIds: TakeOffIdsByDrawingId[], isVisible: boolean) {
    let drawingsWithFilteredTakeOffIds: TakeOffIdsByDrawingId[] = [];

    drawingWithTakeOffIds.forEach((item) => {
      if (item.drawingId && Array.isArray(item.takeoffIds)) {
        let filteredTakeoffIds = item.takeoffIds.filter((takeoffId) => takeoffId);

        if (filteredTakeoffIds.length > 0) {
          drawingsWithFilteredTakeOffIds.push({ drawingId: item.drawingId, takeoffIds: filteredTakeoffIds });
        }
      }
    });

    if (drawingsWithFilteredTakeOffIds.length === 0) {
      return;
    }

    this.annotationsFacade.setAnnotationsVisibilityByTakeoffId(drawingsWithFilteredTakeOffIds, isVisible);
  }

  private setAnnotationsVisibilityByGroupIds(groupIds: string[], isVisible: boolean) {
    this.annotationsFacade.setAnnotationsVisibilityByGroupIds([...new Set(groupIds)], isVisible);
  }

  private isGraphicalTakeoffActiveRoute(): boolean {
    return this.router.isActive(this.router.parseUrl(ROUTE_PATHS.GRAPHICAL_TAKEOFF), {
      paths: 'exact',
      queryParams: 'ignored',
      fragment: 'ignored',
      matrixParams: 'ignored',
    });
  }

  private addTakeoff(takeoffId: string, takeoffMode: string, drawingId: string, layerId: string, layerName: string) {
    this.setOrCreateActiveLayer(layerName);

    const tool = this.getToolByTakeoffMode(takeoffMode);
    this.canvasManager.setTakeoffTool(tool, takeoffId);
  }

  private getToolByTakeoffMode(takeoffMode) {
    switch (takeoffMode) {
      case 'Length': {
        return this.toolsProvider.lengthTakeoffAnnotation;
      }
      case 'Count': {
        return this.toolsProvider.manualCountTakeoffAnnotation;
      }
      case 'Area': {
        return this.toolsProvider.areaTakeoffAnnotation;
      }
      default: {
        throw new Error(`Failed to handle "addTakeoff": takeoffMode="${takeoffMode} not supported`);
      }
    }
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
      } else {
        this.estimatesFacade.updateMeasurementAndIndustry(id, measurementSystem, industryEnum);
      }
    });
  }

  private setOrCreateActiveLayer(layerName: string) {
    if (layerName) {
      this.layersFacade.layers$
        .pipe(
          map((layers) => layers.find((l) => !l.deleted && l.nodeName?.toLowerCase() === layerName.toLowerCase())),
          take(1)
        )
        .subscribe((layer) => {
          if (layer) {
            this.setActiveLayer(layer);
          } else {
            this.createLayer(layerName);
          }
        });
    }
  }

  private createLayer(layerName: string) {
    this.layersFacade.layers$
      .pipe(
        map((layers) => layers.find((l) => !l.deleted && l.nodeName?.toLowerCase() === layerName.toLowerCase())),
        filter((data) => Boolean(data)),
        take(1)
      )
      .subscribe((layer) => {
        this.setActiveLayer(layer);
        this.trySetStyleOnLayerByName(layer);
      });

    this.layersFacade.createLayer(layerName, null);
  }

  private setActiveLayer(layer: LayerNode) {
    this.layersFacade.setActiveLayer(layer.id);

    if (layer.metadata?.styleReferenceId) {
      this.stylesFacade.setActiveStyle(layer.metadata.styleReferenceId);
    }
  }

  private trySetStyleOnLayerByName(layer: LayerNode) {
    this.stylesFacade.jobStyles$
      .pipe(
        take(1),
        map((styles) => styles.find((s) => s.name?.toLocaleLowerCase() === layer.nodeName.toLocaleLowerCase()))
      )
      .subscribe((style) => {
        if (style) {
          this.updateLayerStyle(layer, style);
          this.stylesFacade.setActiveStyle(style.id);
        } else {
          this.stylesFacade.toggleCreateStyleForLayerDialog(layer.id, layer.nodeName);
        }
      });
  }

  private updateLayerStyle(layer: LayerNode, style: Style): void {
    this.layersFacade.editLayer(layer.id, layer.nodeName, style.id);
  }
}
