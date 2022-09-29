import { Component, Input, OnInit } from '@angular/core';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
const { GROUP_TYPE } = AnnotationsConstants;

@Component({
  selector: 'mep-ecui-annotation-properties',
  templateUrl: './ecui-annotation-properties.component.html',
  styleUrls: ['./ecui-annotation-properties.component.scss']
})
export class EcuiAnnotationPropertiesComponent implements OnInit {
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;
  @Input() showPointText = false;
  @Input() showAddersElevation = false;
  @Input() isIsometric = false;
  @Input() selectedEstimateItem: EstimateItem;
  @Input() unitByCodeRepository: RepositoryByKey<UnitWithCode>;

  private readonly unsubscribe$ = new Subject();
  isOpen$: Observable<boolean>;

  constructor(private annotationsFacade: AnnotationsFacade,  private translocoService: TranslocoService) { }

  ngOnInit() {
    this.isOpen$ = combineLatest([
      this.annotationsFacade.selectedAnnotationGroup$,
      this.annotationsFacade.isAnnotationDetailsPanelPinned$,
      this.annotationsFacade.isAnnotationDetailsPanelOpen$,
    ]).pipe(
      map(([annotationGroup, pinState, isAnnotationDetailsPanelOpen]) => {
        const selectedAnnotationGroupExists =
          annotationGroup &&
          annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.legend &&
          annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.linkedView;

          this.annotationsFacade.toggleAnnotationDetailsPanel(selectedAnnotationGroupExists);
          return selectedAnnotationGroupExists;
      })
    );
  }

  canApplyFillColor$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType) => {
      return [
        GROUP_TYPE.rectangleWorkspace,
        GROUP_TYPE.polygonWorkspace,
        GROUP_TYPE.areaAnnotation,
        GROUP_TYPE.connectedPolygon,
        GROUP_TYPE.rectangle,
        GROUP_TYPE.circle,
        GROUP_TYPE.pointGroup,
        GROUP_TYPE.connectedLine,
        GROUP_TYPE.arrow,
        GROUP_TYPE.searchResults,
      ].includes(groupType);
    })
  );

  canApplyOutlineColor$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType) => {
      return [
        GROUP_TYPE.circle,
        GROUP_TYPE.pointGroup,
        GROUP_TYPE.searchResults,
        GROUP_TYPE.connectedLine,
        GROUP_TYPE.arrow,
      ].includes(groupType);
    })
  );

  canApplyLineColor$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType: string) => {
      return [
        GROUP_TYPE.rectangleWorkspace,
        GROUP_TYPE.polygonWorkspace,
        GROUP_TYPE.areaAnnotation,
        GROUP_TYPE.connectedPolygon,
        GROUP_TYPE.rectangle,
        GROUP_TYPE.connectedLine,
        GROUP_TYPE.arrow,
        GROUP_TYPE.dimensionLine,
      ].includes(groupType);
    })
  );

  getLineLabel$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType: string) => {
      let label = this.translocoService.translate('sharedAnnotations.sidebar.line-label');

      if (
        [
          GROUP_TYPE.rectangleWorkspace,
          GROUP_TYPE.polygonWorkspace,
          GROUP_TYPE.areaAnnotation,
          GROUP_TYPE.connectedPolygon,
          GROUP_TYPE.rectangle,
        ].includes(groupType)
      ) {
        label = this.translocoService.translate('sharedAnnotations.sidebar.outline-label');
      }

      return label;
    })
  );

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
