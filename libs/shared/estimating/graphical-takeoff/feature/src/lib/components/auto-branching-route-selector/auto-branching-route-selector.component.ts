import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, computed, effect, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroupType,
  AnnotationType,
  PathwayAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AutoBranchingRoutesInfo,
  ColorUtilities,
  LengthTakeoffProcessor,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { OutsideClickService } from '@hcworkspace/shared/utilities/outside-click';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'mep-auto-branching-route-selector',
  imports: [CommonModule, FormsModule, NgSelectModule, TranslocoDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (pathwaysInfo().length) {
      <div
        [ngStyle]="{
          left: coords().x + 'px',
          top: coords().y + 'px',
        }"
        *transloco="let t; read: 'sharedGraphicalTakeoffFeature.autoBranchingRoutes'"
      >
        <h6>{{ t('chooseRoute') }}</h6>

        <ng-select
          [items]="pathwaysInfo()"
          bindValue="id"
          bindLabel="description"
          [clearable]="false"
          [searchable]="false"
          [placeholder]="routeType()"
        >
          <ng-template ng-option-tmp let-item="item">
            <label
              (mouseenter)="onPathwayHover(item.id)"
              (mouseleave)="onPathwayLeave()"
              (click)="drawPathwayRoute(item.id)"
            >
              {{ item.description }}

              <span>
                @if (item.length) {
                  {{ item.length }} {{ uom() }}
                }
                <span class="pathway-preview">
                  <span class="color-circle" [style.background-color]="item.color"></span>
                </span>
                <i class="modus-icons" [class.selected]="item.selected">check</i>
              </span>
            </label>
          </ng-template>

          <ng-template ng-footer-tmp>
            <hr />

            <h6 class="footerTitle">{{ t('ignorePathways') }}</h6>

            <label (click)="drawOrthogonalRoute()">{{ t('orthogonalRoute') }}</label>
            <label (click)="drawDirectRoute()">{{ t('directRoute') }}</label>
          </ng-template>
        </ng-select>
      </div>
    }
  `,
  styleUrls: ['./auto-branching-route-selector.component.scss'],
})
export class AutoBranchingRouteSelectorComponent implements OnDestroy {
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly elementRef = inject(ElementRef);
  private readonly lengthTakeoffProcessor = inject(LengthTakeoffProcessor);
  private readonly outsideClickService = inject(OutsideClickService);
  private readonly sharedGraphicalTakeoffFacade = inject(SharedGraphicalTakeoffFacade);
  private readonly translocoService = inject(TranslocoService);

  private readonly allRoutes = computed(() => this.autoBranchingRoutesInfo()?.allRoutes);

  private hideOnOutsideClickListener: { remove: () => void };

  readonly autoBranchingRoutesInfo = this.sharedGraphicalTakeoffFacade.autoBranchingRoutesInfo;
  readonly coords = computed(() => this.autoBranchingRoutesInfo()?.pointer);

  readonly pathways = computed(() => {
    return this.annotationsApi
      .annotationGroups()
      .filter(
        (group): group is PathwayAnnotationGroup => group.annotations[0].groupType === AnnotationGroupType.pathway
      );
  });

  readonly routeType = computed(() => {
    const routeType = this.autoBranchingRoutesInfo()?.defaultRouteType;
    switch (routeType) {
      case 'mix':
        return this.translocoService.translate('sharedGraphicalTakeoffFeature.autoBranchingRoutes.multipleRoutes');
      case 'orthogonal':
        return this.translocoService.translate('sharedGraphicalTakeoffFeature.autoBranchingRoutes.orthogonalRoutes');
      case 'direct':
        return this.translocoService.translate('sharedGraphicalTakeoffFeature.autoBranchingRoutes.directRoutes');
      default:
        const pathwayDescription = this.pathways().find((p) => p.id === routeType.pathwayId).customDescription;
        return pathwayDescription;
    }
  });

  private readonly selectedPathwayId = computed(() => {
    const routeType = this.autoBranchingRoutesInfo()?.defaultRouteType;
    return typeof routeType === 'object' ? routeType.pathwayId : undefined;
  });

  readonly pathwaysInfo = computed(() => {
    try {
      const firstRoute = this.allRoutes()?.[0];
      if (!firstRoute) {
        return [];
      }

      const pathwaysInfo = firstRoute
        .filter((route) => route.pathwayId)
        .map((route) => {
          const pathway = this.pathways().find((p) => p.id === route.pathwayId);

          return {
            id: route.pathwayId,
            description: pathway.customDescription,
            length:
              this.allRoutes().length > 1
                ? undefined
                : (route.length * this.sharedGraphicalTakeoffFacade.loadedDrawingScaleMultiplier()).toFixed(2),
            selected: Boolean(this.selectedPathwayId() && this.selectedPathwayId() === route.pathwayId),
            color: this.getPathwayColor(route.pathwayId),
          };
        });

      return pathwaysInfo;
    } catch {
      // known issue: pathways will not be found if changing drawings via keyboard shortcut before this component is hidden
      return [];
    }
  });

  readonly uom = computed(() => this.sharedGraphicalTakeoffFacade.loadedDrawing().scale?.drawingUoM?.abbreviation);

  constructor() {
    effect(() => {
      if (this.pathwaysInfo().length) {
        this.hideOnOutsideClickListener?.remove();
        this.hideOnOutsideClickListener = this.outsideClickService.listenToOutsideClick(
          () => this.elementRef.nativeElement,
          () => {
            this.hide();
          }
        );
      } else {
        // if no pathways, we don't show this component (user cannot choose)
        this.hide();
      }
    });
  }

  onPathwayHover(pathwayId: string) {
    this.sharedGraphicalTakeoffFacade.highlightAnnotationGroupOnHover(pathwayId);
  }

  onPathwayLeave() {
    this.sharedGraphicalTakeoffFacade.clearAnnotationGroupHighlight();
  }

  drawPathwayRoute(pathwayId: string) {
    const pointsArr = this.allRoutes().map((routesPerStartPoint) => {
      return routesPerStartPoint.find((route) => route.pathwayId === pathwayId).points;
    });
    this.lengthTakeoffProcessor.createGroup(pointsArr, {
      lastPointAdder: this.autoBranchingRoutesInfo().lastPointAdder,
    });
    this.updateDefaultRouteType({ pathwayId });
  }

  drawOrthogonalRoute() {
    const pointsArr = this.allRoutes().map((routesPerStartPoint) => {
      return routesPerStartPoint.find((route) => !route.pathwayId).points;
    });
    this.lengthTakeoffProcessor.createGroup(pointsArr, {
      lastPointAdder: this.autoBranchingRoutesInfo().lastPointAdder,
    });
    this.updateDefaultRouteType('orthogonal');
  }

  drawDirectRoute() {
    const pointsArr = this.allRoutes().map((routesPerStartPoint) => [
      routesPerStartPoint[0].startPointCoords,
      this.autoBranchingRoutesInfo().endpointCoords,
    ]);
    this.lengthTakeoffProcessor.createGroup(pointsArr, {
      lastPointAdder: this.autoBranchingRoutesInfo().lastPointAdder,
    });
    this.updateDefaultRouteType('direct');
  }

  ngOnDestroy() {
    this.hide();
  }

  private getPathwayColor(pathwayId: string): string {
    const pathway = this.pathways().find((p) => p.id === pathwayId);
    const firstLineAnnotation = pathway?.annotations?.find((a) => a.type === AnnotationType.line);

    if (!firstLineAnnotation?.baseStroke) {
      return;
    }

    const color = firstLineAnnotation.baseStroke;
    const opacity = firstLineAnnotation.opacity ?? 1;

    return ColorUtilities.convertHexToRGBA(color, opacity);
  }

  private updateDefaultRouteType(routeType: AutoBranchingRoutesInfo['defaultRouteType']) {
    const current = this.autoBranchingRoutesInfo();
    if (current) {
      this.sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo({ ...current, defaultRouteType: routeType });
    }
  }

  private hide() {
    this.hideOnOutsideClickListener?.remove();
    this.lengthTakeoffProcessor.saveAnyPendingGroups();
    this.sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo(undefined);
  }
}
