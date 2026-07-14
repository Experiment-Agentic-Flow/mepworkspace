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
    @if (routesInfo().length) {
      <div
        [ngStyle]="{
          left: coords().x + 'px',
          top: coords().y + 'px',
        }"
        *transloco="let t; read: 'sharedGraphicalTakeoffFeature.autoBranchingRoutes'"
      >
        <h6>{{ t('chooseRoute') }}</h6>

        @if (pathwayRoutesDataSource().length > 0) {
          <ng-select
            [items]="pathwayRoutesDataSource()"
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

              <label (click)="drawOrthogonalRoute()"
                >{{ t('orthogonalRoute') }}
                @if (defaultRouteType() === 'orthogonal') {
                  <i class="modus-icons" [class.selected]="true">check</i>
                }
              </label>
              <label (click)="drawDirectRoute()"
                >{{ t('directRoute') }}
                @if (defaultRouteType() === 'direct') {
                  <i class="modus-icons" [class.selected]="true">check</i>
                }
              </label>
            </ng-template>
          </ng-select>
        } @else if (noPathwayRoutesDataSource().length > 0) {
          <ng-select
            [items]="noPathwayRoutesDataSource()"
            bindValue="id"
            bindLabel="description"
            [clearable]="false"
            [searchable]="false"
            [placeholder]="routeType()"
          >
            <ng-template ng-option-tmp let-item="item">
              <label (click)="drawNoPathwayRoute(item); $event.stopPropagation()">
                {{ item.description }}
                <i class="modus-icons" [class.selected]="item.selected">check</i>
              </label>
            </ng-template>
          </ng-select>
        }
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
  readonly defaultRouteType = computed(() => this.autoBranchingRoutesInfo()?.defaultRouteType);
  readonly coords = computed(() => this.autoBranchingRoutesInfo()?.pointer);

  readonly pathways = computed(() => {
    return this.annotationsApi
      .annotationGroups()
      .filter(
        (group): group is PathwayAnnotationGroup => group.annotations[0].groupType === AnnotationGroupType.pathway
      );
  });

  readonly routeType = computed(() => {
    const routeType = this.defaultRouteType();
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
    const routeType = this.defaultRouteType();
    return typeof routeType === 'object' ? routeType.pathwayId : undefined;
  });

  readonly routesInfo = computed(() => {
    try {
      const firstRoutes = this.allRoutes()?.[0]; // all routes for first selected start point
      if (!firstRoutes) {
        return [];
      }

      const allRoutesInfo: {
        id: string | undefined;
        type: 'pathway' | 'orthogonal' | 'direct';
        description: string;
        length: string | undefined;
        selected: boolean;
        color: string | undefined;
      }[] = firstRoutes
        .filter((route) => route.pathwayId)
        .map((route) => {
          const pathway = this.pathways().find((p) => p.id === route.pathwayId);

          return {
            id: route.pathwayId,
            type: 'pathway',
            description: pathway.customDescription,
            length:
              this.allRoutes().length > 1
                ? undefined
                : (route.length * this.sharedGraphicalTakeoffFacade.loadedDrawingScaleMultiplier()).toFixed(2),
            selected: Boolean(this.selectedPathwayId() === route.pathwayId),
            color: this.getPathwayColor(route.pathwayId),
          };
        });

      const defaultRouteType = this.defaultRouteType();

      allRoutesInfo.push({
        id: undefined,
        type: 'orthogonal',
        description: this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.autoBranchingRoutes.orthogonalRoute'
        ),
        length: undefined,
        selected: Boolean(defaultRouteType === 'orthogonal'),
        color: undefined,
      });

      allRoutesInfo.push({
        id: undefined,
        type: 'direct',
        description: this.translocoService.translate('sharedGraphicalTakeoffFeature.autoBranchingRoutes.directRoute'),
        length: undefined,
        selected: Boolean(defaultRouteType === 'direct'),
        color: undefined,
      });

      return allRoutesInfo;
    } catch {
      // known issue: pathways will not be found if changing drawings via keyboard shortcut before this component is hidden
      return [];
    }
  });

  readonly pathwayRoutesDataSource = computed(() => {
    return this.routesInfo().filter((route) => route.type === 'pathway');
  });

  readonly noPathwayRoutesDataSource = computed(() => {
    return this.routesInfo().filter((route) => route.type !== 'pathway');
  });

  readonly uom = computed(() => this.sharedGraphicalTakeoffFacade.loadedDrawing().scale?.drawingUoM?.abbreviation);

  constructor() {
    effect(() => {
      if (this.routesInfo().length) {
        this.hideOnOutsideClickListener?.remove();
        this.hideOnOutsideClickListener = this.outsideClickService.listenToOutsideClick(
          () => this.elementRef.nativeElement,
          () => {
            this.hide();
          }
        );
      } else {
        // if no route, we don't show this component (user cannot choose)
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

  drawNoPathwayRoute(selectedRoute: { id: string; type: 'pathway' | 'orthogonal' | 'direct' }) {
    switch (selectedRoute.type) {
      case 'orthogonal':
        this.drawOrthogonalRoute();
        break;
      case 'direct':
        this.drawDirectRoute();
        break;
    }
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
    if (current && current.defaultRouteType !== routeType) {
      this.sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo({ ...current, defaultRouteType: routeType });
    }
  }

  private hide() {
    this.hideOnOutsideClickListener?.remove();
    this.lengthTakeoffProcessor.saveAnyPendingGroups();
    this.sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo(undefined);
  }
}
