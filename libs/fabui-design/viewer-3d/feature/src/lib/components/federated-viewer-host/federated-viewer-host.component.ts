import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  DestroyRef,
  ElementRef,
  inject,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  Fab3DViewerElement,
  loadFab3DRemote,
  BillOfMaterialsDataAccessConfig,
  BillOfMaterialsService,
} from '@hcworkspace/fabui/bill-of-materials/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { distinctUntilChanged, filter } from 'rxjs';
import { FederatedViewerPortService } from '../../services/federated-viewer-port.service';

type RemoteStatus = 'loading' | 'ready' | 'error';

/**
 * Hosts the module-federation `<trb-fab-3d-viewer>` inside fabui-design
 * (integration plan §8.2, "federated" viewer mode).
 *
 * Responsibilities are deliberately narrow: load the MF remote (entry from
 * Viewer3DDataAccessConfig), render the element with a live auth token, and
 * bind/unbind the shared Viewer3DService to it. Project initialization and
 * model loading are driven by the surrounding fabui-design integration (the
 * ViewerPort adapter), not hardcoded here.
 */
@Component({
  selector: 'fabui-federated-viewer-host',
  standalone: true,
  imports: [AsyncPipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './federated-viewer-host.component.html',
  styleUrls: ['./federated-viewer-host.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FederatedViewerHostComponent {
  protected readonly authFacade = inject(MepAuthenticateFacade);
  readonly #config = inject(BillOfMaterialsDataAccessConfig);
  private readonly viewerService = inject(BillOfMaterialsService);
  private readonly port = inject(FederatedViewerPortService);
  private readonly destroyRef = inject(DestroyRef);

  /** Drives the federation load lifecycle. */
  readonly status = signal<RemoteStatus>('loading');

  // Relay outputs (handler shape inherited from the retired iframe host), so
  // the surrounding Viewer3DComponent wires federated mode uniformly.
  /** Viewer selection as app-side composite ids. */
  readonly selectionChanged = output<string[]>();
  /** A model finished loading (Trimble Connect file id). */
  readonly modelLoaded = output<string>();
  /** A model failed to load. */
  readonly modelError = output<{ modelId: string; error: string }>();
  /** The remote controller became ready (fires on every re-ready). */
  readonly viewerReady = output<void>();

  /** Model ids already reported via modelLoaded (diff basis for the stream relay). */
  private readonly reportedModelIds = new Set<string>();

  /** Binds the shared service to the element once it enters the DOM. */
  @ViewChild('viewer')
  set viewer(ref: ElementRef<Fab3DViewerElement> | undefined) {
    if (ref?.nativeElement) {
      this.viewerService.attach(ref.nativeElement);
    }
  }

  constructor() {
    this.destroyRef.onDestroy(() => this.viewerService.detach());

    this.port.ready$.pipe(distinctUntilChanged(), takeUntilDestroyed()).subscribe((ready) => {
      if (ready) this.viewerReady.emit();
    });
    this.port.selection$
      .pipe(takeUntilDestroyed())
      .subscribe((compositeIds) => this.selectionChanged.emit(compositeIds));
    this.port.loadedModelIds$.pipe(takeUntilDestroyed()).subscribe((ids) => {
      const loaded = new Set(ids);
      for (const modelId of loaded) {
        if (!this.reportedModelIds.has(modelId)) {
          this.reportedModelIds.add(modelId);
          this.modelLoaded.emit(modelId);
        }
      }
      for (const modelId of [...this.reportedModelIds]) {
        if (!loaded.has(modelId)) this.reportedModelIds.delete(modelId);
      }
    });
    this.port.lastError$
      .pipe(
        filter((error): error is { modelId: string; error: string } => error !== null),
        distinctUntilChanged(),
        takeUntilDestroyed()
      )
      .subscribe((error) => this.modelError.emit(error));

    void this.load();
  }

  async load(): Promise<void> {
    this.status.set('loading');
    try {
      await loadFab3DRemote(this.#config.remoteEntry);
      this.status.set('ready');
    } catch (error) {
      console.error('Fab 3D Viewer remote failed to load', error);
      this.status.set('error');
    }
  }

  retry(): void {
    void this.load();
  }
}
