import { Component, computed, effect, Input, OnDestroy, signal, TemplateRef, ViewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  annotationDetailsCanvasPanelId,
  AnnotationGroup,
  AnnotationGroupType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { distinctUntilChanged, map, takeUntil } from 'rxjs/operators';

const autoOpenAnnotationDetails_settingsKey = 'autoOpenAnnotationDetails';

@Component({
  selector: 'mep-annotation-properties',
  templateUrl: './annotation-properties.component.html',
  styleUrls: ['./annotation-properties.component.scss'],
  standalone: false,
})
export class AnnotationPropertiesComponent implements OnDestroy {
  @Input() showBusy = false;
  @Input() showPointText = false;
  @Input() showAddersElevation = false;
  @Input() isIsometric = false;
  @Input() customPanel: TemplateRef<any>;

  @ViewChild('rightCanvasPanelTemplate') rightCanvasPanelTemplate: TemplateRef<any>;
  @ViewChild('rightCanvasPanelHeaderTemplate') rightCanvasPanelHeaderTemplate: TemplateRef<any>;

  private readonly unsubscribe$ = new Subject<void>();

  readonly selectedAnnotationGroup = toSignal(this.annotationsFacade.selectedAnnotationGroup$);
  readonly selectedAnnotationGroupSupported = computed(() =>
    this.annotationGroupSupportsPanel(this.selectedAnnotationGroup())
  );

  readonly annotationIconSrc = this.assetPath('annotation-graphical.svg');

  readonly multipleGroupsSelected$ = this.annotationsFacade.selectedAnnotationGroups$.pipe(
    map((selectedAnnotationGroups) => selectedAnnotationGroups.length > 1),
    distinctUntilChanged()
  );

  private readonly userSettings = toSignal(this.sharedUserSettingsFacade.userSettings$);
  readonly autoOpenEnabled = computed(() =>
    signal<boolean>(this.userSettings()?.[autoOpenAnnotationDetails_settingsKey] ?? true)
  );

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private translocoService: TranslocoService,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private sharedUserSettingsFacade: SharedUserSettingsFacade
  ) {
    this.annotationsFacade.toggleAnnotationDetailsPanel$.pipe(takeUntilDestroyed()).subscribe(() => {
      const state = this.sharedGraphicalTakeoffApi.rightCanvasPanelData()?.id !== annotationDetailsCanvasPanelId;
      this.setAnnotationDetailsRightCanvasPanel(state);
    });

    effect(
      () => {
        const groupSupported = this.selectedAnnotationGroupSupported();
        if (this.autoOpenEnabled()()) {
          this.setAnnotationDetailsRightCanvasPanel(groupSupported);
        }
      },
      { allowSignalWrites: true }
    );
  }

  private annotationGroupSupportsPanel(annotationGroup: AnnotationGroup) {
    const groupType = annotationGroup?.annotations[0]?.groupType;
    return Boolean(
      groupType && groupType !== AnnotationGroupType.linkedView && groupType !== AnnotationGroupType.image
    );
  }

  private setAnnotationDetailsRightCanvasPanel(isAnnotationDetailsPanelOpen: boolean) {
    if (isAnnotationDetailsPanelOpen) {
      this.sharedGraphicalTakeoffApi.setRightCanvasPanel({
        id: annotationDetailsCanvasPanelId,
        title: this.translocoService.translate('sharedAnnotations.sidebar.annotationDetails'),
        templateRef: this.rightCanvasPanelTemplate,
        headerTemplateRef: this.rightCanvasPanelHeaderTemplate,
        onClose: () => {},
      });
    } else {
      this.sharedGraphicalTakeoffApi.closeRightCanvasPanel(annotationDetailsCanvasPanelId);
    }
  }

  canApplyFillColor$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType) => {
      return [
        AnnotationGroupType.rectangularWorkspace,
        AnnotationGroupType.polygonWorkspace,
        AnnotationGroupType.areaTakeoff,
        AnnotationGroupType.polygon,
        AnnotationGroupType.rectangle,
        AnnotationGroupType.circle,
        AnnotationGroupType.manualCountTakeoff,
        AnnotationGroupType.lengthTakeoff,
        AnnotationGroupType.arrow,
        AnnotationGroupType.autoCountTakeoff,
        AnnotationGroupType.note,
      ].includes(groupType);
    })
  );

  canApplyOutlineColor$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType) => {
      return [
        AnnotationGroupType.rectangularWorkspace,
        AnnotationGroupType.polygonWorkspace,
        AnnotationGroupType.areaTakeoff,
        AnnotationGroupType.polygon,
        AnnotationGroupType.rectangle,
        AnnotationGroupType.circle,
        AnnotationGroupType.manualCountTakeoff,
        AnnotationGroupType.autoCountTakeoff,
        AnnotationGroupType.lengthTakeoff,
        AnnotationGroupType.arrow,
      ].includes(groupType);
    })
  );

  canApplyLineColor$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType) => {
      return [
        AnnotationGroupType.lengthTakeoff,
        AnnotationGroupType.arrow,
        AnnotationGroupType.dimension,
        AnnotationGroupType.freehandHighlighter,
        AnnotationGroupType.lineHighlighter,
        AnnotationGroupType.pen,
      ].includes(groupType);
    })
  );

  getLineLabel$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType) => {
      let label = this.translocoService.translate('sharedAnnotations.sidebar.line-label');

      if ([AnnotationGroupType.freehandHighlighter, AnnotationGroupType.lineHighlighter].includes(groupType)) {
        label = this.translocoService.translate('sharedAnnotations.sidebar.highlighter-label');
      }

      return label;
    })
  );

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  setAutoOpen(e: { value?: boolean }) {
    this.autoOpenEnabled().set(e.value);
    this.sharedUserSettingsFacade.updateUserSettings(autoOpenAnnotationDetails_settingsKey, e.value);
  }

  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in angular.json
    return `/assets/estimation/images/${fileName}`;
  }
}
