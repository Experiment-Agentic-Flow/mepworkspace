import { Component, Input, OnInit } from '@angular/core';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { TakeoffQuantityResultService } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';
const { GROUP_TYPE } = AnnotationsConstants;

@Component({
  selector: 'mep-ecui-annotation-properties',
  templateUrl: './ecui-annotation-properties.component.html',
  styleUrls: ['./ecui-annotation-properties.component.scss'],
})
export class EcuiAnnotationPropertiesComponent implements OnInit {
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;
  @Input() showPointText = false;
  @Input() isIsometric = false;
  @Input() showAddersElevation = false;
  @Input() selectedEstimateItem: EstimateItem;
  @Input() unitByCodeRepository: RepositoryByKey<UnitWithCode>;

  private readonly unsubscribe$ = new Subject();
  isOpen$: Observable<boolean>;

  canApplyFillColor$: Observable<boolean>;
  canApplyOutlineColor$: Observable<boolean>;
  canApplyLineColor$: Observable<boolean>;
  getLineLabel$: Observable<string>;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private translocoService: TranslocoService,
    private takeoffQuantityResultService: TakeoffQuantityResultService
  ) {}

  ngOnInit() {
    this.isOpen$ = this.annotationsFacade.selectedAnnotationGroup$.pipe(
      map((annotationGroup) => {
        const selectedAnnotationGroupExists =
          annotationGroup &&
          annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.legend &&
          annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.linkedView;

        this.annotationsFacade.toggleAnnotationDetailsPanel(selectedAnnotationGroupExists);
        return selectedAnnotationGroupExists;
      })
    );

    this.canApplyFillColor$ = this.annotationsFacade.annotationGroupType$.pipe(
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

    this.canApplyOutlineColor$ = this.annotationsFacade.annotationGroupType$.pipe(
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

    this.canApplyLineColor$ = this.annotationsFacade.annotationGroupType$.pipe(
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

    this.getLineLabel$ = this.annotationsFacade.annotationGroupType$.pipe(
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
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onAdd(result: number) {
    let value = JSON.stringify({ resultValue: result, subtract: false });
    this.takeoffQuantityResultService.store('takeoffQuantityResult', {value} );
  }

  onSubtract(result: number) {
    let value = JSON.stringify({ resultValue: result, subtract: true });
    this.takeoffQuantityResultService.store('takeoffQuantityResult', {value} );
  }
}
