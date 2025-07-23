import { CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { Component, computed, effect, Input, OnDestroy, signal, TemplateRef, ViewChild, input, Signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  annotationDetailsCanvasPanelId,
  AnnotationGroup,
  AnnotationGroupType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { distinctUntilChanged, map, takeUntil } from 'rxjs/operators';

type AnnotationDetailsSection = {
  id: string;
  headerTitleKey: string;
  headerTitle: Signal<string | undefined>;
  templateRef: TemplateRef<any>;
  collapsed: boolean;
};

type AnnotationDetailsSectionCollapsed = {
  id: string;
  collapsed: boolean;
};

export const autoOpenAnnotationDetails_settingsKey = 'autoOpenAnnotationDetails';
export const annotationDetailsSectionsOrder_settingsKey = 'annotationDetailsSectionsOrder';

export const STYLE_SECTION_ID = 'annotation-details-style-section';
export const LAYER_SECTION_ID = 'annotation-details-layer-section';
export const ANNOTATION_PROPERTIES_SECTION_ID = 'annotation-details-properties-section';
export const ANNOTATION_CUSTOM_SECTION_ID = 'annotation-details-custom-section';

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
  
  readonly customPanel = input<{ template: TemplateRef<unknown>; title: Signal<string> } | undefined>(undefined);

  @ViewChild('rightCanvasPanelTemplate') rightCanvasPanelTemplate: TemplateRef<any>;
  @ViewChild('rightCanvasPanelHeaderTemplate') rightCanvasPanelHeaderTemplate: TemplateRef<any>;
  @ViewChild('annotationDetailsStyleTemplate') annotationDetailsStyleTemplate: TemplateRef<any>;
  @ViewChild('annotationDetailsLayerTemplate') annotationDetailsLayerTemplate: TemplateRef<any>;
  @ViewChild('annotationDetailsPropertiesTemplate') annotationDetailsPropertiesTemplate: TemplateRef<any>;
  @ViewChild('annotationDetailsCustomTemplate') annotationDetailsCustomTemplate: TemplateRef<any>;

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

  readonly autoOpenEnabled = computed(() => {
    const userSettings = this.userSettingsApi.userSettings();
    return signal<boolean>(userSettings?.[autoOpenAnnotationDetails_settingsKey] ?? true);
  });

  private readonly defaultAnnotationDetailsSectionsOrder = [
    STYLE_SECTION_ID,
    LAYER_SECTION_ID,
    ANNOTATION_PROPERTIES_SECTION_ID,
  ];
  private readonly annotationDetailsSectionsOrder = computed(() => {
    // The user settings are saved per user and application, so there will be no overlap with other applications 
    // (e.g. changing the order of panels in one application won't affect another).
    const userSettings = this.userSettingsApi.userSettings();
    console.log('AnnotationDetailsSectionsOrder:', userSettings?.[annotationDetailsSectionsOrder_settingsKey]);
    console.log('this.customPanel', this.customPanel);
    console.log('this.customPanel()', this.customPanel());
    console.log('this.customPanelTemplate', this.customPanel()?.template);
    console.log('this.customPanelTitle', this.customPanel()?.title());
    if (!(userSettings?.[annotationDetailsSectionsOrder_settingsKey])) {
      // If the user settings are not available, use the default order
      let sectionsOrder = [...this.defaultAnnotationDetailsSectionsOrder];
      if (this.customPanel()) {
        sectionsOrder.push(ANNOTATION_CUSTOM_SECTION_ID);
      }
      return signal<string[]>(sectionsOrder);
    }

    // Backwards compatibility for old user settings which did not include the custom section
    let sectionsOrder = userSettings[annotationDetailsSectionsOrder_settingsKey];
    if (this.customPanel() && !sectionsOrder.includes(ANNOTATION_CUSTOM_SECTION_ID)) {
      // If the custom panel order is not in the user settings, add the custom panel last
      sectionsOrder = [...sectionsOrder, ANNOTATION_CUSTOM_SECTION_ID];
    } else if (!this.customPanel() && sectionsOrder.includes(ANNOTATION_CUSTOM_SECTION_ID)) {
      // If the custom panel is not provided, but available in the user settings, remove it. At the moment this doesn't happen.
      sectionsOrder = sectionsOrder.filter((sectionId) => sectionId !== ANNOTATION_CUSTOM_SECTION_ID);
    }
    return signal<string[]>(sectionsOrder);
  });

  // TODOSS: are the settings saved per user or per user & application?
  private readonly annotationDetailsSectionsCollapsed = signal<AnnotationDetailsSectionCollapsed[]>([
    { id: STYLE_SECTION_ID, collapsed: false },
    { id: LAYER_SECTION_ID, collapsed: false },
    { id: ANNOTATION_PROPERTIES_SECTION_ID, collapsed: false },
    { id: ANNOTATION_CUSTOM_SECTION_ID, collapsed: false },
  ]);

  readonly annotationDetailsSections = computed(() => {
    return this.annotationDetailsSectionsOrder()().map((sectionId): AnnotationDetailsSection => {
      const section = this.annotationDetailsSectionsCollapsed().find((s) => s.id === sectionId);

      switch (sectionId) {
        case STYLE_SECTION_ID:
          return {
            id: sectionId,
            headerTitleKey: 'style',
            headerTitle: signal(undefined),
            templateRef: this.annotationDetailsStyleTemplate,
            collapsed: section.collapsed,
          };
        case LAYER_SECTION_ID:
          return {
            id: sectionId,
            headerTitleKey: 'layer',
            headerTitle: signal(undefined),
            templateRef: this.annotationDetailsLayerTemplate,
            collapsed: section.collapsed,
          };
        case ANNOTATION_PROPERTIES_SECTION_ID:
          return {
            id: sectionId,
            headerTitleKey: 'annotationProperties',
            headerTitle: signal(undefined),
            templateRef: this.annotationDetailsPropertiesTemplate,
            collapsed: section.collapsed,
          };
        case ANNOTATION_CUSTOM_SECTION_ID:
          return {
            id: sectionId,
            headerTitleKey: 'customPanel', // This isn't translated since if the custom panel is provided, it should have its own title
            headerTitle: this.customPanel()?.title,
            templateRef: this.annotationDetailsCustomTemplate,
            collapsed: section.collapsed,
          };
      }
    });
  });

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private translocoService: TranslocoService,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private userSettingsApi: UserSettingsApi
  ) {
    this.annotationsFacade.toggleAnnotationDetailsPanel$.pipe(takeUntilDestroyed()).subscribe(() => {
      const state = this.sharedGraphicalTakeoffApi.rightCanvasPanelData()?.id !== annotationDetailsCanvasPanelId;
      this.setAnnotationDetailsRightCanvasPanel(state);
    });

    effect(
      () => {
        const groupSupported = this.selectedAnnotationGroupSupported();
        if (this.autoOpenEnabled()() && this.rightCanvasPanelTemplate && this.rightCanvasPanelHeaderTemplate) {
          this.setAnnotationDetailsRightCanvasPanel(groupSupported);
        }
      },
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
        title: this.translocoService.translate('sharedAnnotations.annotationDetails.annotationDetails'),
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
      let label = this.translocoService.translate('sharedAnnotations.annotationDetails.line-label');

      if ([AnnotationGroupType.freehandHighlighter, AnnotationGroupType.lineHighlighter].includes(groupType)) {
        label = this.translocoService.translate('sharedAnnotations.annotationDetails.highlighter-label');
      }

      return label;
    })
  );

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  setAutoOpen(e: { value?: boolean }) {
    this.autoOpenEnabled().set(e.value);
    this.userSettingsApi.updateUserSettings(autoOpenAnnotationDetails_settingsKey, e.value);
  }

  drop(event: CdkDragDrop<CdkDropList>) {
    this.annotationDetailsSectionsOrder().update((order) => {
      const updatedOrder = [...order];
      moveItemInArray(updatedOrder, event.previousIndex, event.currentIndex);

      this.userSettingsApi.updateUserSettings(annotationDetailsSectionsOrder_settingsKey, updatedOrder);
      return updatedOrder;
    });
  }

  toggleCollapse(annotationDetailsSectionId: string) {
    this.annotationDetailsSectionsCollapsed.update((sections) => {
      const updatedSections = [...sections];
      const updatedSection = updatedSections.find((section) => section.id === annotationDetailsSectionId);
      updatedSection.collapsed = !updatedSection.collapsed;
      return updatedSections;
    });
  }

  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in angular.json
    return `/assets/estimation/images/${fileName}`;
  }
}
