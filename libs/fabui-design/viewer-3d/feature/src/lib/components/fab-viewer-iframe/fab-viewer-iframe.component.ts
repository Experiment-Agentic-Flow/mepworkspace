import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  signal,
  ViewChild,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Subject, filter, takeUntil } from 'rxjs';
import { environment } from 'apps/fabui-design/src/environments/environment';

// ---------------------------------------------------------------------------
// PostMessage protocol types (mirror of fab-viewer-host's protocol)
// ---------------------------------------------------------------------------

/** Inbound = iframe -> parent (what Corsa receives). */
interface Fab3dInboundMessage {
  type:
    | 'fab3d:ready'
    | 'fab3d:modelLoaded'
    | 'fab3d:modelError'
    | 'fab3d:loadingProgress'
    | 'fab3d:selection';
  modelId?: string;
  error?: string;
  progress?: number;
  elements?: string[];
}

/**
 * FabViewerIframeComponent
 *
 * Embeds the fab-viewer-host app (SolidJS) in an iframe and bridges
 * Corsa's Angular world to the 3D viewer via postMessage.
 *
 * Usage:
 *   <fabui-fab-viewer-iframe
 *     (selectionChanged)="onSelection($event)"
 *     (modelLoaded)="onModelLoaded($event)"
 *     (modelError)="onModelError($event)"
 *     (loadingProgress)="onProgress($event)" />
 *
 * Then call its public methods:
 *   viewChild.loadModel(modelId, signedUrl, fitToView)
 *   viewChild.unloadModel(modelId)
 *   viewChild.selectElements(modelId, entityIds)
 *   viewChild.fitToView(modelId?)
 *   viewChild.updateSettings({ theme, projectUnit, ... })
 */
@Component({
  selector: 'fabui-fab-viewer-iframe',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (state() === 'loading') {
      <div class="status-container">
        <p class="message">Loading 3D Viewer...</p>
      </div>
    }
    @if (state() === 'error') {
      <div class="status-container">
        <p class="message">3D Viewer is unavailable.</p>
        <p class="hint">The remote at {{ remoteUrl }} could not be reached.</p>
      </div>
    }
    @if (state() === 'ready') {
      <iframe
        #viewerIframe
        [src]="safeSrc"
        class="viewer-iframe"
        frameborder="0"
        allow="fullscreen"
      ></iframe>
    }
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        height: 100%;
      }
      .status-container {
        padding: 2rem;
        text-align: center;
      }
      .message {
        font-weight: 600;
        margin-bottom: 0.5rem;
      }
      .hint {
        color: var(--modus-wc-color-base-content-secondary, #6a6e79);
      }
      .viewer-iframe {
        width: 100%;
        height: 100%;
        border: none;
      }
    `,
  ],
})
export class FabViewerIframeComponent implements OnInit, OnDestroy {
  @ViewChild('viewerIframe', { static: false })
  iframeRef!: ElementRef<HTMLIFrameElement>;

  /** Whether the iframe has signaled fab3d:ready. */
  @Input() initialTheme?: string;
  @Input() initialProjectUnit?: string;

  // Events emitted to the parent viewer-3d component
  @Output() selectionChanged = new EventEmitter<string[]>();
  @Output() modelLoaded = new EventEmitter<string>();
  @Output() modelError = new EventEmitter<{ modelId: string; error: string }>();
  @Output() loadingProgress = new EventEmitter<{ modelId: string; progress: number }>();
  @Output() viewerReady = new EventEmitter<void>();

  readonly remoteUrl = environment.fab3dViewerRemoteUrl ?? 'http://localhost:4202';
  readonly state = signal<'loading' | 'ready' | 'error'>('loading');

  safeSrc: SafeResourceUrl | null = null;

  private sanitizer = inject(DomSanitizer);
  private authFacade = inject(MepAuthenticateFacade);

  private destroy$ = new Subject<void>();
  private currentToken: string | undefined;
  private iframeReady = false;
  /** Queue messages that arrive before the iframe signals ready. */
  private pendingMessages: object[] = [];
  private messageHandler = this.handleMessage.bind(this);

  async ngOnInit(): Promise<void> {
    // Subscribe to token stream so we can forward to the iframe
    this.authFacade.token$
      .pipe(
        filter((token): token is string => !!token),
        takeUntil(this.destroy$)
      )
      .subscribe((token) => {
        this.currentToken = token;
        this.sendToIframe({ type: 'fab3d:auth', authToken: token });
      });

    try {
      // Probe the remote to verify it's alive
      await fetch(this.remoteUrl, {
        method: 'HEAD',
        mode: 'no-cors',
        signal: AbortSignal.timeout(4000),
      });
      // bypassSecurityTrustResourceUrl is required for iframe src binding.
      // The URL comes from the environment config, not user input.
      this.safeSrc = this.sanitizer.bypassSecurityTrustResourceUrl(this.remoteUrl);
      this.state.set('ready');
      window.addEventListener('message', this.messageHandler);
    } catch {
      console.error('[FabViewerIframe] Remote unreachable:', this.remoteUrl);
      this.state.set('error');
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    window.removeEventListener('message', this.messageHandler);
  }

  // -------------------------------------------------------------------------
  // Public API – called by the parent viewer-3d component
  // -------------------------------------------------------------------------

  /** Send a model load command. modelUrl should be a pre-signed download URL. */
  loadModel(modelId: string, modelUrl: string, fitToView = true): void {
    this.sendToIframe({
      type: 'fab3d:loadModel',
      modelId,
      modelUrl,
      fitToView,
    });
  }

  /** Unload a model by ID. */
  unloadModel(modelId: string): void {
    this.sendToIframe({ type: 'fab3d:unloadModel', modelId });
  }

  /** Programmatically select entities in the viewer. */
  selectElements(modelId: string, entityIds: number[]): void {
    this.sendToIframe({ type: 'fab3d:select', modelId, entityIds });
  }

  /** Clear selection in the viewer. */
  clearSelection(): void {
    this.sendToIframe({ type: 'fab3d:clearSelection' });
  }

  /** Fit the camera to a specific model or all models. */
  fitToView(modelId?: string): void {
    this.sendToIframe({ type: 'fab3d:fitToView', modelId });
  }

  /** Apply model-level visual overrides (opacity, selectability). */
  applyModelConfig(modelId: string, config: { opacity?: number; selectable?: boolean }): void {
    this.sendToIframe({
      type: 'fab3d:applyModelConfig',
      modelId,
      opacity: config.opacity,
      selectable: config.selectable,
    });
  }

  /** Update viewer settings (theme, units, toolbar). */
  updateSettings(settings: {
    theme?: string;
    projectUnit?: string;
    showToolbar?: boolean;
    toolbarPreset?: string;
    toolbarPosition?: string;
  }): void {
    this.sendToIframe({ type: 'fab3d:settings', ...settings });
  }

  /**
   * Colorize specific entities in the 3D viewer with custom material properties.
   * Each entry targets a model and its entity IDs with color/opacity overrides.
   */
  colorizeElements(
    entries: { modelId: string; entityIds: number[]; color?: string; opacity?: number }[]
  ): void {
    this.sendToIframe({ type: 'fab3d:colorizeElements', entries });
  }

  /**
   * Reset custom materials on specific entities back to their original appearance.
   */
  resetElementColors(
    entries: { modelId: string; entityIds: number[] }[]
  ): void {
    this.sendToIframe({ type: 'fab3d:resetElementColors', entries });
  }

  /**
   * Reset ALL custom materials across all models (full reset).
   */
  resetAllColors(): void {
    this.sendToIframe({ type: 'fab3d:resetAllColors' });
  }

  // -------------------------------------------------------------------------
  // PostMessage handling
  // -------------------------------------------------------------------------

  private handleMessage(event: MessageEvent): void {
    // Only accept messages from the expected origin
    if (!this.remoteUrl.startsWith(event.origin)) return;

    const data = event.data as Fab3dInboundMessage;
    if (!data || typeof data !== 'object' || !data.type) return;
    if (!data.type.startsWith('fab3d:')) return;

    switch (data.type) {
      case 'fab3d:ready':
        console.info('[FabViewerIframe] Iframe ready.');
        this.iframeReady = true;
        // Send auth token
        if (this.currentToken) {
          this.sendToIframeImmediate({ type: 'fab3d:auth', authToken: this.currentToken });
        }
        // Send initial settings if provided
        if (this.initialTheme || this.initialProjectUnit) {
          this.sendToIframeImmediate({
            type: 'fab3d:settings',
            theme: this.initialTheme,
            projectUnit: this.initialProjectUnit,
          });
        }
        // Drain pending queue
        for (const msg of this.pendingMessages) {
          this.sendToIframeImmediate(msg);
        }
        this.pendingMessages = [];
        this.viewerReady.emit();
        break;

      case 'fab3d:modelLoaded':
        if (data.modelId) {
          this.modelLoaded.emit(data.modelId);
        }
        break;

      case 'fab3d:modelError':
        if (data.modelId) {
          this.modelError.emit({
            modelId: data.modelId,
            error: data.error ?? 'Unknown error',
          });
        }
        break;

      case 'fab3d:loadingProgress':
        if (data.modelId != null && data.progress != null) {
          this.loadingProgress.emit({
            modelId: data.modelId,
            progress: data.progress,
          });
        }
        break;

      case 'fab3d:selection':
        this.selectionChanged.emit(data.elements ?? []);
        break;
    }
  }

  /** Send a message to the iframe, queuing if not yet ready. */
  private sendToIframe(message: object): void {
    if (!this.iframeReady) {
      this.pendingMessages.push(message);
      return;
    }
    this.sendToIframeImmediate(message);
  }

  /** Send a message immediately (no queuing). */
  private sendToIframeImmediate(message: object): void {
    const contentWindow = this.iframeRef?.nativeElement?.contentWindow;
    if (!contentWindow) return;
    contentWindow.postMessage(message, this.remoteUrl);
  }
}
