import { Component, OnDestroy, OnInit, ViewChild, effect } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupType,
  DetachedMessage,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasCallback, LeftNavigationType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { MultiWindowService } from 'ngx-multi-window';
import { Observable, Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, filter, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { CanvasComponent } from '../../components/canvas/canvas.component';
import { GraphicalTakeoffKeyboardShortcutConfig } from '../../components/keyboard-shortcuts/graphical-takeoff-keyboard-shortcut.config';
import { KeyboardShortcutData } from '../../components/keyboard-shortcuts/keyboard-shortcuts.component';
import { CanvasCallbackHandler } from '../../services/canvas-callback.handler';

@Component({
  selector: 'mep-drawing-viewer',
  templateUrl: './detached-graphical-takeoff.component.html',
  styleUrls: ['./detached-graphical-takeoff.component.scss'],
})
export class DetachedGraphicalTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(CanvasComponent) canvasComponent: CanvasComponent;

  activeDrawing: Drawing = null;
  activeAnnotations: UngroupedAnnotation[] = null;
  annotations$: Observable<AnnotationGroup[]>;
  annotationGroups: AnnotationGroup[];
  drawingChanged = false;
  private selectedSubJob: SubJob;

  leftCanvasPanelTitleText: string;
  selectedEstimateId = null;

  readonly unsubscribe = new Subject<void>();
  isOpenAddImage = false;

  readonly LeftNavigationType = LeftNavigationType;
  readonly leftNavigationContext = this.sharedGraphicalTakeoffFacade.leftNavigationContext;

  /** Keyboard shortcuts which don't have an equivalent toolbar button */
  readonly keyboardShortcutsDataSource: KeyboardShortcutData[] = [
    this.keyboardShortcutConfig.cancelRun,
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
    this.keyboardShortcutConfig.nextDrawing,
    this.keyboardShortcutConfig.previousDrawing,
    this.keyboardShortcutConfig.previouslySelectedDrawing,
    this.keyboardShortcutConfig.nextSelectedDrawing,
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private annotationSerializer: AnnotationSerializer,
    private annotationsFacade: AnnotationsFacade,
    private canvasCallbackHandler: CanvasCallbackHandler,
    private drawingsApi: DrawingsApi,
    private keyboardShortcutConfig: GraphicalTakeoffKeyboardShortcutConfig,
    private multiWindowService: MultiWindowService,
    private stateService: StateService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    public sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    effect(() => {
      const tool = this.sharedGraphicalTakeoffFacade.canvasTool();
      this.isOpenAddImage = tool?.name === AnnotationGroupType.image;
    });

    effect(() => {
      const leftNavigationContext = this.sharedGraphicalTakeoffFacade.leftNavigationContext();

      switch (leftNavigationContext.type) {
        case LeftNavigationType.Drawings:
          this.leftCanvasPanelTitleText = this.translocoService.translate('sharedAnnotations.drawingsPanel.drawings');
          break;
        case LeftNavigationType.Views:
          this.leftCanvasPanelTitleText = this.translocoService.translate('sharedAnnotations.views.views');
          break;
        case LeftNavigationType.AnnotationFilters:
          this.leftCanvasPanelTitleText = this.translocoService.translate(
            'sharedAnnotations.filters.annotationFilters'
          );
          break;
        case LeftNavigationType.Debug:
          this.leftCanvasPanelTitleText = 'Debug';
          break;
        default:
          this.leftCanvasPanelTitleText = null;
          break;
      }
    });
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
        this.drawingsApi.selectDrawing(params.drawingId);
      }
    });

    this.drawingsApi.selectedDrawing$
      .pipe(
        takeUntil(this.unsubscribe),
        filter((drawing) => !!drawing)
      )
      .subscribe((drawing) => {
        this.drawingChanged = this.activeDrawing?.id !== drawing.id;
        this.activeDrawing = drawing;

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

  onNotifyUser(event: CanvasCallback) {
    this.canvasCallbackHandler.handleNotifyCallback(event, {
      cannotDeleteMultiDrawingLinkCallback: () => {
        this.showToastMultiRunDeleteWarning();
      },
    });
  }

  private showToastMultiRunDeleteWarning() {
    this.toastService.warning(this.translocoService.translate('sharedAnnotations.multiPageRun.toast.deleteWarning'));
  }

  onSelectedDrawingChanged = (selectedDrawing) => {
    this.drawingsApi.selectDrawing(selectedDrawing.id);
  };

  closeLeftCanvasPanel() {
    this.sharedGraphicalTakeoffFacade.toggleLeftNavigation({ type: LeftNavigationType.None });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  onDataChanged(event: any) {
    this.canvasCallbackHandler.handleDataCallback(event, {}, this.activeDrawing.id);
  }
}
