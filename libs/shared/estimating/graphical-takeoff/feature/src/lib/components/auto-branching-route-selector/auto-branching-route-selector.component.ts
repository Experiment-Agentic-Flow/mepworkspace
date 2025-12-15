import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, computed, effect, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import {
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
            <label (click)="drawPathwayRoute(item.id)">
              {{ item.description }}

              <span>
                @if (item.length) {
                  {{ item.length }} {{ uom() }}
                }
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
      .filter((group) => group.annotations[0].groupType === AnnotationGroupType.pathway);
  });

  readonly routeType = computed(() => {
    const routeType = this.autoBranchingRoutesInfo()?.defaultRouteType;
    switch (routeType) {
      case 'mix':
        return this.translocoService.translate('sharedGraphicalTakeoffFeature.autoBranchingRoutes.multipleRoutes');
      case 'orthogonal':
        return this.translocoService.translate('sharedGraphicalTakeoffFeature.autoBranchingRoutes.orthogonalRoutes');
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

  drawPathwayRoute(pathwayId: string) {
    const pathwayRoutes = this.allRoutes().map((routesPerStartPoint) => {
      return routesPerStartPoint.find((route) => route.pathwayId === pathwayId);
    });
    pathwayRoutes.forEach((route) => {
      this.lengthTakeoffProcessor.createGroup(route.points, 'commit');
    });

    this.hide();
  }

  drawOrthogonalRoute() {
    const orthogonalRoutes = this.allRoutes().map((routesPerStartPoint) => {
      return routesPerStartPoint.find((route) => !route.pathwayId);
    });
    orthogonalRoutes.forEach((route) => {
      this.lengthTakeoffProcessor.createGroup(route.points, 'commit');
    });

    this.hide();
  }

  drawDirectRoute() {
    const directRoutes = this.allRoutes().map((routesPerStartPoint) => [
      routesPerStartPoint[0].startPointCoords,
      this.autoBranchingRoutesInfo().endpointCoords,
    ]);
    directRoutes.forEach((route) => {
      this.lengthTakeoffProcessor.createGroup(route, 'commit');
    });

    this.hide();
  }

  ngOnDestroy() {
    this.hide();
  }

  private hide() {
    this.hideOnOutsideClickListener?.remove();
    this.lengthTakeoffProcessor.saveAnyPendingGroups();
    this.sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo(undefined);
  }
}
