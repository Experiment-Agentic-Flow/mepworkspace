import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  ViewChild,
} from '@angular/core';
import {
  Fab3DViewerElement,
  loadFab3DRemote,
  Viewer3DDataAccessConfig,
  Viewer3DService,
} from '@hcworkspace/fabui/viewer3D/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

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
  readonly #config = inject(Viewer3DDataAccessConfig);
  private readonly viewerService = inject(Viewer3DService);
  private readonly destroyRef = inject(DestroyRef);

  /** Drives the federation load lifecycle. */
  readonly status = signal<RemoteStatus>('loading');

  /** Binds the shared service to the element once it enters the DOM. */
  @ViewChild('viewer')
  set viewer(ref: ElementRef<Fab3DViewerElement> | undefined) {
    if (ref?.nativeElement) {
      this.viewerService.attach(ref.nativeElement);
    }
  }

  constructor() {
    this.destroyRef.onDestroy(() => this.viewerService.detach());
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
