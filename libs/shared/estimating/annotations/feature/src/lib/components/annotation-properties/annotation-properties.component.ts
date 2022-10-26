import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject, combineLatest } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
const { GROUP_TYPE } = AnnotationsConstants;

@Component({
  selector: 'mep-annotation-properties',
  templateUrl: './annotation-properties.component.html',
  styleUrls: ['./annotation-properties.component.scss'],
})
export class AnnotationPropertiesComponent implements OnInit, OnDestroy {
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;
  @Input() showPointText = false;
  @Input() showAddersElevation = false;
  @Input() isIsometric = false;

  private readonly unsubscribe$ = new Subject();
  pinState = false;
  isOpen$: Observable<boolean>;
  showNoSelectedAnnotationMessage: boolean;

  readonly pinIconSrc = this.assetPath('pin.svg');
  readonly annotationIconSrc = this.assetPath('annotation-graphical.svg');

  constructor(private annotationsFacade: AnnotationsFacade, private translocoService: TranslocoService) {}

  ngOnInit() {
    this.annotationsFacade.isAnnotationDetailsPanelPinned$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((pinState) => (this.pinState = pinState));

    this.isOpen$ = combineLatest([
      this.annotationsFacade.selectedAnnotationGroup$,
      this.annotationsFacade.isAnnotationDetailsPanelPinned$,
      this.annotationsFacade.isAnnotationDetailsPanelOpen$,
    ]).pipe(
      map(([annotationGroup, pinState, isAnnotationDetailsPanelOpen]) => {
        // We are removing the message to the user in case panel is pinned and no annotation is selected
        this.showNoSelectedAnnotationMessage = false;

        const selectedAnnotationGroupExists =
          annotationGroup &&
          annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.legend &&
          annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.linkedView;

        // When pin state is false, we are showing the panel based on the fact an annotation is selected or not
        if (!pinState) {
          this.annotationsFacade.toggleAnnotationDetailsPanel(selectedAnnotationGroupExists);
          return selectedAnnotationGroupExists;
        }

        // If the pin state is true, and panel is already closed, we don't open it anymore
        if (!isAnnotationDetailsPanelOpen) {
          return false;
        }

        // In this case, the panel is pinned, open and no annotation is selected, therefore we inform the user he should select one
        if (!selectedAnnotationGroupExists) {
          this.showNoSelectedAnnotationMessage = true;
        }

        // Pin state is true, the panel is already open, therefore the panel will still be open
        return true;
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
        GROUP_TYPE.highlighter,
        GROUP_TYPE.highlighterLine,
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
      if (
        [
          GROUP_TYPE.highlighter,
          GROUP_TYPE.highlighterLine,
        ].includes(groupType)
      ) {
        label = this.translocoService.translate('sharedAnnotations.sidebar.highlighter-label');
      }

      return label;
    })
  );

  getWidthLabel$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType: string) => {
      let label = this.translocoService.translate('stylesFeature.style.strokeWidth');

      if (
        [
          GROUP_TYPE.highlighter,
          GROUP_TYPE.highlighterLine,
        ].includes(groupType)
      ) {
        label = this.translocoService.translate('stylesFeature.style.highlighterWidth');
      }

      return label;
    })
  );

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  changePinState(): void {
    this.annotationsFacade.pinAnnotationDetailsPanel(!this.pinState);
  }

  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in angular.json
    return `/assets/estimation/images/${fileName}`;
  }
}
