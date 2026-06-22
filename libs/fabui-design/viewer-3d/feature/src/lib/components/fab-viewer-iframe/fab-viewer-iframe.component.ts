import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
  inject,
  Inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FABUI_DESIGN_3D_VIEWER_REMOTE_URL } from '@hcworkspace/fabui-design/shared/util';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Subject, filter, takeUntil } from 'rxjs';

// ---------------------------------------------------------------------------
// PostMessage protocol types (mirror of fab-viewer-host's protocol)
// ---------------------------------------------------------------------------

/** Entity data from connectivity index scan (iframe -> parent). */
export interface ConnectivityEntityData {
  entityId: number;
  properties: unknown[];
  bounds: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } } | null;
}

/** Result of a connectivity index build request. */
export interface ConnectivityIndexResult {
  requestId: string;
  modelId: string;
  entities: ConnectivityEntityData[];
  totalScanned: number;
  buildTimeMs: number;
}

/** Inbound = iframe -> parent (what Corsa receives). */
interface Fab3dInboundMessage {
  type:
    | 'fab3d:ready'
    | 'fab3d:modelLoaded'
    | 'fab3d:modelError'
    | 'fab3d:loadingProgress'
    | 'fab3d:selection'
    | 'fab3d:connectivityIndexResult';
  modelId?: string;
  error?: string;
  progress?: number;
  elements?: string[];
  // Connectivity index result fields
  requestId?: string;
  entities?: ConnectivityEntityData[];
  totalScanned?: number;
  buildTimeMs?: number;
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
  templateUrl: './fab-viewer-iframe.component.html',
  styleUrls: ['./fab-viewer-iframe.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabViewerIframeComponent implements OnInit, OnDestroy {
  @ViewChild('viewerIframe', { static: false })
  iframeRef!: ElementRef<HTMLIFrameElement>;

  /** Whether the iframe has signaled fab3d:ready. */
  initialTheme = input<string | undefined>(undefined);
  initialProjectUnit = input<string | undefined>(undefined);

  // Events emitted to the parent viewer-3d component
  selectionChanged = output<string[]>();
  modelLoaded = output<string>();
  modelError = output<{ modelId: string; error: string }>();
  loadingProgress = output<{ modelId: string; progress: number }>();
  viewerReady = output<void>();

  readonly remoteUrl: string;
  readonly remoteOrigin: string;
  readonly state = signal<'loading' | 'ready' | 'error'>('loading');
  readonly errorHint = signal<string>('');
  readonly iframeLoaded = signal<boolean>(false);

  safeSrc: SafeResourceUrl | null = null;

  private sanitizer = inject(DomSanitizer);
  private authFacade = inject(MepAuthenticateFacade);

  private destroy$ = new Subject<void>();
  private currentToken: string | undefined;
  private iframeReady = false;
  /** Queue messages that arrive before the iframe signals ready. */
  private pendingMessages: object[] = [];
  private messageHandler = this.handleMessage.bind(this);
  private readinessTimeoutId?: ReturnType<typeof setTimeout>;
  /** Pending connectivity index request resolvers, keyed by requestId. */
  private pendingConnectivityRequests = new Map<
    string,
    { resolve: (result: ConnectivityIndexResult) => void; reject: (err: Error) => void }
  >();

  constructor(@Inject(FABUI_DESIGN_3D_VIEWER_REMOTE_URL) remoteUrl: string) {
    this.remoteUrl = remoteUrl || 'http://localhost:4202';
    this.remoteOrigin = this.toOrigin(this.remoteUrl);
  }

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

    // Avoid preflight probing (cross-origin HEAD can fail while iframe navigation still works).
    // Bind iframe src immediately and wait for the runtime handshake (`fab3d:ready`).
    // bypassSecurityTrustResourceUrl is required for iframe src binding.
    // The URL comes from environment config, not user input.
    this.safeSrc = this.sanitizer.bypassSecurityTrustResourceUrl(this.remoteUrl);
    this.state.set('ready');
    window.addEventListener('message', this.messageHandler);

    // If the iframe never sends "fab3d:ready", show a concrete error instead of hanging indefinitely.
    this.readinessTimeoutId = setTimeout(() => {
      if (!this.iframeReady) {
        this.state.set('error');
        this.errorHint.set(this.iframeLoaded() ? this.remoteCrashHint() : this.remoteEmbedHint());
      }
    }, 15000);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    window.removeEventListener('message', this.messageHandler);
    if (this.readinessTimeoutId) {
      clearTimeout(this.readinessTimeoutId);
      this.readinessTimeoutId = undefined;
    }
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

  /** Fit the camera to the current selection. */
  fitToSelection(): void {
    this.sendToIframe({ type: 'fab3d:fitToView', fitToSelection: true });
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
  colorizeElements(entries: { modelId: string; entityIds: number[]; color?: string; opacity?: number }[]): void {
    this.sendToIframe({ type: 'fab3d:colorizeElements', entries });
  }

  /**
   * Reset custom materials on specific entities back to their original appearance.
   */
  resetElementColors(entries: { modelId: string; entityIds: number[] }[]): void {
    this.sendToIframe({ type: 'fab3d:resetElementColors', entries });
  }

  /**
   * Reset ALL custom materials across all models (full reset).
   */
  resetAllColors(): void {
    this.sendToIframe({ type: 'fab3d:resetAllColors' });
  }

  /**
   * Request the iframe to scan all model entities and return raw property data.
   * The iframe iterates all entity IDs, reads their properties and bounding boxes,
   * and sends them back via `fab3d:connectivityIndexResult`.
   *
   * This is the primary mechanism for the Angular host to access model entity data
   * when the viewer is embedded in an iframe (since the host cannot directly call
   * viewer APIs).
   *
   * @param timeoutMs Maximum time to wait for the result (default: 120s for large models).
   * @returns Promise resolving to the raw entity data from the iframe.
   */
  requestConnectivityIndex(timeoutMs = 120000): Promise<ConnectivityIndexResult> {
    const requestId = `ci-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    return new Promise<ConnectivityIndexResult>((resolve, reject) => {
      // Set up timeout
      const timer = setTimeout(() => {
        this.pendingConnectivityRequests.delete(requestId);
        reject(new Error(`Connectivity index request timed out after ${timeoutMs}ms`));
      }, timeoutMs);

      // Store resolver (clear timeout on resolve/reject)
      this.pendingConnectivityRequests.set(requestId, {
        resolve: (result) => {
          clearTimeout(timer);
          resolve(result);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        },
      });

      // Send the request to the iframe
      this.sendToIframe({ type: 'fab3d:buildConnectivityIndex', requestId });
    });
  }

  // -------------------------------------------------------------------------
  // PostMessage handling
  // -------------------------------------------------------------------------

  private handleMessage(event: MessageEvent): void {
    // Only accept messages from the expected origin
    if (event.origin !== this.remoteOrigin) return;

    const data = event.data as Fab3dInboundMessage;
    if (!data || typeof data !== 'object' || !data.type) return;
    if (!data.type.startsWith('fab3d:')) return;

    switch (data.type) {
      case 'fab3d:ready':
        this.iframeReady = true;
        if (this.readinessTimeoutId) {
          clearTimeout(this.readinessTimeoutId);
          this.readinessTimeoutId = undefined;
        }
        this.errorHint.set('');
        // Send auth token
        if (this.currentToken) {
          this.sendToIframeImmediate({ type: 'fab3d:auth', authToken: this.currentToken });
        }
        // Send initial settings if provided
        const theme = this.initialTheme();
        const projectUnit = this.initialProjectUnit();
        if (theme || projectUnit) {
          this.sendToIframeImmediate({
            type: 'fab3d:settings',
            theme,
            projectUnit,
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

      case 'fab3d:connectivityIndexResult':
        if (data.requestId) {
          const pending = this.pendingConnectivityRequests.get(data.requestId);
          if (pending) {
            this.pendingConnectivityRequests.delete(data.requestId);
            pending.resolve({
              requestId: data.requestId,
              modelId: data.modelId ?? '',
              entities: data.entities ?? [],
              totalScanned: data.totalScanned ?? 0,
              buildTimeMs: data.buildTimeMs ?? 0,
            });
          }
        }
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
    contentWindow.postMessage(message, this.remoteOrigin);
  }

  onIframeLoad(): void {
    this.iframeLoaded.set(true);
  }

  onIframeError(): void {
    this.state.set('error');
    this.errorHint.set(this.remoteEmbedHint());
  }

  private toOrigin(url: string): string {
    try {
      return new URL(url).origin;
    } catch {
      return url;
    }
  }

  private remoteEmbedHint(): string {
    return (
      `No ready handshake received from ${this.remoteOrigin}. ` +
      'The iframe may be blocked by embed headers (X-Frame-Options / frame-ancestors) or the remote is unavailable.'
    );
  }

  private remoteCrashHint(): string {
    return (
      `The iframe loaded from ${this.remoteOrigin}, but no ready handshake arrived. ` +
      'This usually means the remote app crashed during startup before posting fab3d:ready.'
    );
  }
}
