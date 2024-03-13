import { Component, Input, OnDestroy, OnInit, TemplateRef } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, map, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
const { GROUP_TYPE } = AnnotationsConstants;

@Component({
  selector: 'mep-annotation-properties',
  templateUrl: './annotation-properties.component.html',
  styleUrls: ['./annotation-properties.component.scss'],
})
export class AnnotationPropertiesComponent implements OnInit, OnDestroy {
  @Input() showBusy = false;
  @Input() showPointText = false;
  @Input() showAddersElevation = false;
  @Input() isIsometric = false;
  @Input() customPanel: TemplateRef<any>;

  private readonly unsubscribe$ = new Subject<void>();
  pinState = false;
  isOpen$: Observable<boolean>;
  showNoSelectedAnnotationMessage: boolean;

  readonly pinIconSrc = this.assetPath('pin.svg');
  readonly annotationIconSrc = this.assetPath('annotation-graphical.svg');

  readonly multipleGroupsSelected$ = this.annotationsFacade.selectedAnnotationGroups$.pipe(
    map((selectedAnnotationGroups) => selectedAnnotationGroups.length > 1),
    distinctUntilChanged()
  );

  showSourceName$ = combineLatest([
    this.annotationsFacade.selectedAnnotationGroup$,
    this.stateService.featureRecommendedProducts$,
  ]).pipe(
    map(([annotationGroup, featureRecommendedProducts]) => {
      return this.annotationObjectInfo.isTakeoffType(annotationGroup?.annotations[0]) && featureRecommendedProducts;
    })
  );

  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationsFacade: AnnotationsFacade,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {}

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

        const groupSupportsPanel = this.annotationGroupSupportsPanel(annotationGroup);

        // When pin state is false, we are showing the panel based on the fact an annotation is selected or not
        if (!pinState) {
          this.annotationsFacade.toggleAnnotationDetailsPanel(groupSupportsPanel);
          return groupSupportsPanel;
        }

        // If the pin state is true, and panel is already closed, we don't open it anymore
        if (!isAnnotationDetailsPanelOpen) {
          return false;
        }

        // In this case, the panel is pinned, open and no annotation is selected, therefore we inform the user he should select one
        if (!groupSupportsPanel) {
          this.showNoSelectedAnnotationMessage = true;
        }

        // Pin state is true, the panel is already open, therefore the panel will still be open
        return true;
      })
    );
  }

  private annotationGroupSupportsPanel(annotationGroup: AnnotationGroup) {
    const groupType = annotationGroup?.annotations[0]?.groupType;
    return Boolean(
      groupType && groupType !== AnnotationGroupType.linkedView && groupType !== AnnotationGroupType.image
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
        GROUP_TYPE.stickyNote,
      ].includes(groupType);
    })
  );

  canApplyOutlineColor$ = this.annotationsFacade.annotationGroupType$.pipe(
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

      if ([GROUP_TYPE.highlighter, GROUP_TYPE.highlighterLine].includes(groupType)) {
        label = this.translocoService.translate('sharedAnnotations.sidebar.highlighter-label');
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
