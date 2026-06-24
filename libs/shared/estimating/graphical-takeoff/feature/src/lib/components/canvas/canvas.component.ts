import {
  AfterViewInit,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import {
  PointTexts,
  PolarSettings,
  SegmentLengths,
  VerticalLengths,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import {
  CanvasManager,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MODES, scaleCalibrationToolName } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { IntervalUtils } from './interval-utils';
import { Logger } from '@hcworkspace/shared/utilities/logger';

@Component({
  selector: 'mep-canvas',
  templateUrl: './canvas.component.html',
  styleUrls: ['./canvas.component.css'],
  standalone: false,
})
export class CanvasComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly canvasManager = inject(CanvasManager);
  private readonly logger = inject(Logger);
  private readonly sharedGraphicalTakeoffFacade = inject(SharedGraphicalTakeoffFacade);
  private readonly sharedUserCompanySettingsApi = inject(SharedUserCompanySettingsApi);
  private readonly stateService = inject(StateService);
  private readonly translocoService = inject(TranslocoService);

  @Input() userSettings: {
    userId: string;
    userName: string;
  };
  readonly annotationGroups = input<AnnotationGroup[]>([]);
  readonly activeDrawing = input<Drawing>();
  @Input() detachedMode = false;

  @ViewChild('canvasContainer') canvasContainerElementRef: ElementRef;
  @ViewChild('backgroundCanvas') backgroundCanvasElementRef: ElementRef;
  @ViewChild('annotationCanvas') annotationCanvasElementRef: ElementRef;
  @ViewChild('foregroundCanvas') foregroundCanvasElementRef: ElementRef;

  readonly foregroundCanvasVisible = computed(() => {
    const tool = this.sharedGraphicalTakeoffFacade.canvasTool();
    return (
      Boolean(tool && tool.name !== scaleCalibrationToolName) ||
      this.sharedGraphicalTakeoffFacade.canvasMode() === MODES.pan
    );
  });

  resizeId = null;
  currentViewport: { width: number; height: number };
  canvasLayoutElement: HTMLElement;
  polarSettings: PolarSettings;

  crosshairLeft = '0px';
  crosshairTop = '0px';
  isCrosshairEnabled = computed(() => {
    return this.sharedUserCompanySettingsApi.canvasSettings().crossHairEnabled;
  });

  private unsubscribe$ = new Subject<void>();
  private canvasMaxZoomLevel: number;

  constructor() {
    this.stateService.polarSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((polarSettings) => {
      this.polarSettings = polarSettings;
    });

    this.sharedUserCompanySettingsApi.canvasSettings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((canvasSettings) => {
        this.canvasMaxZoomLevel = canvasSettings.maxZoomLevel;
      });

    inject(IntervalUtils).intervalUntilDestroyed(() => {
      this.captureLogRocketCanvas();
    }, 1000);

    this.sharedGraphicalTakeoffFacade.calculateCanvasViewPort$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.setCanvasViewport();
    });

    effect(() => {
      const activeDrawing = this.activeDrawing();
      this.sharedGraphicalTakeoffFacade.whenViewportIsSet(() => {
        this.canvasManager.loadDrawing({ ...activeDrawing });
      });
    });

    effect(() => {
      const annotationGroups = this.annotationGroups();
      this.sharedGraphicalTakeoffFacade.whenCanvasManagerIsInitialized(() => {
        this.canvasManager.loadAnnotations(annotationGroups);
      });
    });

    this.sharedGraphicalTakeoffFacade.reloadAnnotationsOnCanvas$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.canvasManager.loadAnnotations(this.annotationGroups());
    });
  }

  ngOnInit() {
    setTimeout(() => {
      const { showVerticalLength, showSegmentLength } = this.sharedUserCompanySettingsApi.canvasSettings();

      this.canvasManager.init({
        canvasId: 'annotationCanvas',
        activeUserId: this.userSettings ? this.userSettings.userId : '',
        activeUserName: this.userSettings ? this.userSettings.userName : '',
        detached: this.detachedMode,
        polarCountEnabled: this.polarSettings.polarCountEnabled,
        snapAngles: this.getSnapAngles(this.polarSettings.angleInterval),
        showVerticalLengths:
          showVerticalLength === VerticalLengths.showAlways
            ? 'always'
            : showVerticalLength === VerticalLengths.showWhenSelected
              ? 'whenSelected'
              : 'never',
        showSegmentLengths: 
          showSegmentLength === SegmentLengths.showWhenSelected
            ? 'whenSelected'
            : showSegmentLength === SegmentLengths.showAlways
              ? 'always'
              : 'never',
        perimeterText: this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.perimeter'),
        areaText: this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.area'),
        stickyNoteText: this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.stickyNoteText'),
        maxZoomLevel: this.canvasMaxZoomLevel,
      });

      this.stateService.showPointText$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedPointText) => {
        const showPointText =
          selectedPointText === PointTexts.showAlways
            ? 'always'
            : selectedPointText === PointTexts.showWhenSelected
              ? 'whenSelected'
              : 'never';
        this.sharedGraphicalTakeoffFacade.setPointText(showPointText);
      });

      this.stateService.showSegmentLength$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedSegmentLength) => {
        const segmentLength =
          selectedSegmentLength === SegmentLengths.showWhenSelected
            ? 'whenSelected'
            : selectedSegmentLength === SegmentLengths.showAlways
              ? 'always'
              : 'never';
        this.sharedGraphicalTakeoffFacade.setSegmentLength(segmentLength);
      });

      this.stateService.showVerticalLength$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedVerticalLength) => {
        const verticalLength =
          selectedVerticalLength === VerticalLengths.showAlways
            ? 'always'
            : selectedVerticalLength === VerticalLengths.showWhenSelected
              ? 'whenSelected'
              : 'never';
        this.sharedGraphicalTakeoffFacade.setVerticalLength(verticalLength);
      });

      combineLatest([
        this.sharedGraphicalTakeoffFacade.takeoffInProgress$,
        this.sharedGraphicalTakeoffFacade.takeoffEditingDisabled$,
      ])
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe(() => {
          if (this.detachedMode) {
            return;
          }

          this.canvasManager.setAllObjectsSelectionBehavior();
        });
    });
  }

  private getSnapAngles(interval: number) {
    const snapAngles = [];
    for (let i = 0; i <= 360; i += interval) {
      snapAngles.push(i);
    }

    return snapAngles;
  }

  onCanvasContainerResize() {
    this.scheduleSetCanvasViewport();
  }

  onCanvasContextLost(ev: Event) {
    // Log error so that we can track it in LogRocket. We may change this to warning or lower in the future.
    const id = (ev.target as HTMLElement)?.id;
    this.logger.error(`Canvas context lost for ${id}.`);
  }

  onCanvasContextRestored(ev: Event) {
    const id = (ev.target as HTMLElement)?.id;
    this.logger.log(`Canvas context restored for ${id}.`);

    this.scheduleSetCanvasViewport();
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.canvasLayoutElement = document.getElementById('mep-canvas-layout');
      this.currentViewport = this.calculateCanvasSize();
    });
  }

  onMouseMove(event: any) {
    this.crosshairLeft = event.offsetX + 'px';
    this.crosshairTop = event.offsetY + 'px';
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.canvasManager.teardown();
  }

  private scheduleSetCanvasViewport() {
    clearTimeout(this.resizeId);
    this.resizeId = setTimeout(() => {
      this.setCanvasViewport();
    }, 100);
  }

  setCanvasViewport() {
    this.currentViewport = this.calculateCanvasSize();
    this.canvasManager.setViewport(this.currentViewport);
  }

  private captureLogRocketCanvas() {
    const backgroundCanvasElement = this.backgroundCanvasElementRef?.nativeElement as HTMLCanvasElement;
    if (!backgroundCanvasElement) {
      return;
    }

    const { width, height } = backgroundCanvasElement;

    const combinedCanvas = document.createElement('canvas');
    combinedCanvas.width = width;
    combinedCanvas.height = height;

    const combinedCtx = combinedCanvas.getContext('2d', { willReadFrequently: true });
    combinedCtx.drawImage(backgroundCanvasElement, 0, 0);

    const annotationCanvasElement = this.annotationCanvasElementRef?.nativeElement as HTMLCanvasElement;
    combinedCtx.drawImage(annotationCanvasElement, 0, 0);

    const foregroundCanvasElement = this.foregroundCanvasElementRef?.nativeElement as HTMLCanvasElement;
    combinedCtx.drawImage(foregroundCanvasElement, 0, 0);

    const combinedDataURL = combinedCanvas.toDataURL();
    this.setLogRocketCanvasImageSource(combinedDataURL);
  }

  private setLogRocketCanvasImageSource(src: string) {
    const containerElement = this.canvasContainerElementRef.nativeElement as HTMLElement;
    containerElement.style.backgroundImage = `url(${src})`;
  }

  calculateCanvasSize() {
    const height = this.canvasLayoutElement.offsetHeight;
    const width = this.canvasLayoutElement.offsetWidth;
    return { width: width, height: height };
  }
}
