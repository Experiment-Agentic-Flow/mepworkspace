import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  DetachedMessage,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import {
  CANVAS_CALLBACK_NAME,
  COMMAND,
  CanvasCallback,
  CanvasCommand,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { MultiWindowService } from 'ngx-multi-window';
import { Observable, Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, filter, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { CanvasNavigationToolbarComponent } from '../../components/canvas-navigation-toolbar/canvas-navigation-toolbar.component';
import { CanvasComponent } from '../../components/canvas/canvas.component';
import { GraphicalTakeoffKeyboardShortcutConfig } from '../../components/keyboard-shortcuts/graphical-takeoff-keyboard-shortcut.config';
import { KeyboardShortcutData } from '../../components/keyboard-shortcuts/keyboard-shortcuts.component';
import { CanvasCallbackHandler } from '../../services/canvas-callback.handler';
import { DetachedGraphicalTakeoffStore } from './store/detached-graphical-takeoff.component.store';

@Component({
  selector: 'mep-drawing-viewer',
  templateUrl: './detached-graphical-takeoff.component.html',
  styleUrls: ['./detached-graphical-takeoff.component.scss'],
})
export class DetachedGraphicalTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(CanvasComponent) canvasComponent: CanvasComponent;
  @ViewChild(CanvasNavigationToolbarComponent) drawingViewToolbarComponent: CanvasNavigationToolbarComponent;

  activeDrawing: Drawing = null;
  activeAnnotations: UngroupedAnnotation[] = null;
  activeCommand: CanvasCommand = null;
  activeCommand$: Observable<CanvasCommand>;
  annotations$: Observable<AnnotationGroup[]>;
  annotationGroups: AnnotationGroup[];
  drawingChanged = false;
  private selectedSubJob: SubJob;

  filterAndViewsPanelTitleText: string;
  selectedEstimateId = null;
  showViewsPanel = false;
  showDrawingsPanel = false;
  displayCanvasToolbar = false;
  readonly unsubscribe = new Subject<void>();
  isScaleNotSetOrIso = true;
  isOpenAddImage = false;

  /** Keyboard shortcuts which don't have an equivalent toolbar button */
  readonly keyboardShortcutsDataSource: KeyboardShortcutData[] = [
    // this.keyboardShortcutConfig.cancelRun,
    this.keyboardShortcutConfig.copy,
    this.keyboardShortcutConfig.paste,
    this.keyboardShortcutConfig.undo,
    this.keyboardShortcutConfig.disconnect,
    this.keyboardShortcutConfig.uncount,
    this.keyboardShortcutConfig.combineKeyboardShortcuts([
      this.keyboardShortcutConfig.uncount,
      this.keyboardShortcutConfig.disconnect,
    ]),
    this.keyboardShortcutConfig.togglePolarOverride,
    this.keyboardShortcutConfig.combineKeyboardShortcuts([
      this.keyboardShortcutConfig.togglePolarOverride,
      this.keyboardShortcutConfig.uncount,
    ]),
    this.keyboardShortcutConfig.addToRun,
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private annotationSerializer: AnnotationSerializer,
    private annotationsFacade: AnnotationsFacade,
    private canvasCallbackHandler: CanvasCallbackHandler,
    private drawingViewerStore: DetachedGraphicalTakeoffStore,
    private keyboardShortcutConfig: GraphicalTakeoffKeyboardShortcutConfig,
    private multiWindowService: MultiWindowService,
    private stateService: StateService,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {
    this.activeCommand$ = this.annotationsFacade.activeCanvasCommand$;
  }

  ngOnInit() {
    this.startSubscriptions();
  }

  startSubscriptions() {
    this.stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe)).subscribe((estimateId) => {
      this.selectedEstimateId = estimateId;
    });

    this.activatedRoute.queryParams.subscribe((params) => {
      if (params.drawingId) {
        this.drawingViewerStore.updateSelectedDrawing(params.drawingId);
      }
    });

    this.drawingViewerStore.selectedDrawing$
      .pipe(
        takeUntil(this.unsubscribe),
        filter((drawing) => !!drawing)
      )
      .subscribe((drawing) => {
        this.drawingChanged = this.activeDrawing?.id !== drawing.id;
        this.activeDrawing = drawing;

        const scaleType = this.activeDrawing?.scale?.scaleType;
        this.isScaleNotSetOrIso = scaleType != null ? scaleType == ScaleType.NoScale : true;

        if (this.drawingChanged) {
          this.resetAnnotations(drawing.id, this.drawingChanged);
        }
      });

    combineLatest([this.annotationsFacade.annotationGroups$, this.stateService.selectedSubJob$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([annotationGroups, selectedSubJob]) => {
        this.selectedSubJob = selectedSubJob;
        this.annotationGroups = this.selectedSubJob
          ? annotationGroups.filter((annotationGroup) => annotationGroup.subJobId === this.selectedSubJob.id)
          : annotationGroups;
        this.loadAnnotations();
      });

    (this.multiWindowService.onMessage() as Observable<DetachedMessage>)
      .pipe(distinctUntilChanged())
      .subscribe((detachedMessage) => {
        switch (detachedMessage.event) {
          case 'annotationsUpdated': {
            const activeDrawingId = this.activeDrawing?.id;
            const drawingId = detachedMessage.data.drawingId;

            if (drawingId === activeDrawingId) {
              this.resetAnnotations(drawingId, this.drawingChanged);
            }
            break;
          }
        }
      });
  }

  private resetAnnotations(drawingId: string, refreshCanvas: boolean) {
    if (refreshCanvas) {
      // This is required to differentiate from the empty objects state and cause a canvas refresh on drawing change
      this.activeAnnotations = null;
    }

    this.annotationsFacade.loadAnnotationsForDrawing(drawingId);
  }

  loadAnnotations() {
    const objects = this.annotationGroups
      .map((group) => this.annotationSerializer.ungroup(group))
      .reduce((prev, current) => [...prev, ...current], []); // this would be Array.flat, but it's only supported on es2019

    this.activeAnnotations = objects;
    this.drawingChanged = false;
  }

  get hasVisibleAnnotations(): boolean {
    return this.activeAnnotations?.filter((annotation) => annotation.hidden !== true).length > 0;
  }

  processCommand(command: CanvasCommand) {
    if (!command) {
      return;
    }

    if (command.command === COMMAND.addImage) {
      this.isOpenAddImage = true;
      return;
    }

    this.canvasComponent.processCommand(command);
  }

  onNotifyUser(event: CanvasCallback) {
    this.canvasCallbackHandler.handleNotifyCallback(event, {
      cannotDeleteMultiDrawingLinkCallback: () => {
        this.showToastMultiRunDeleteWarning();
      },
    });

    if (event?.name === CANVAS_CALLBACK_NAME.changeDrawingCallBack) {
      this.drawingViewerStore.updateSelectedDrawing(event.data);
    } else if (event?.name === CANVAS_CALLBACK_NAME.objectsSelectedCallBack) {
      const data = event.data as any;
      this.annotationsFacade.setSelectedAnnotations(data.selectedAnnotationIds, data.isExternal);
    }
  }

  private showToastMultiRunDeleteWarning() {
    this.toastService.warning(this.translocoService.translate('sharedAnnotations.multiPageRun.toast.deleteWarning'));
  }

  onRotationChangedEvent(event) {
    this.activeDrawing.rotation = event;
  }

  onToolSelected = (command: CanvasCommand) => this.processCommand(command);

  onSelectedDrawingChanged = (selectedDrawing) => {
    this.drawingViewerStore.updateSelectedDrawing(selectedDrawing.id);
  };

  onViewsSelected(show: boolean) {
    this.filterAndViewsPanelTitleText = show
      ? this.translocoService.translate('sharedAnnotations.views.views')
      : undefined;
    this.showViewsPanel = show;
    this.showDrawingsPanel = false;
  }

  onDrawingsSelected(show: boolean) {
    this.filterAndViewsPanelTitleText = show
      ? this.translocoService.translate('sharedAnnotations.drawingsPanel.drawings')
      : undefined;

    this.showDrawingsPanel = show;
    this.showViewsPanel = false;
  }

  onFilterAndViewsPanelClosed() {
    this.filterAndViewsPanelTitleText = undefined;
    this.drawingViewToolbarComponent.deselectFiltersAndViews();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  onDataChanged(event: any) {
    this.canvasCallbackHandler.handleDataCallback(event, {}, this.activeDrawing.id);
  }
}
