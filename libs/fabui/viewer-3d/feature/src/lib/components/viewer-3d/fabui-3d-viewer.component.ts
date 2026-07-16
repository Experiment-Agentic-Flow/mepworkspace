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
  Viewer3DFacade,
  Viewer3DService,
} from '@hcworkspace/fabui/viewer3D/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

type RemoteStatus = 'loading' | 'ready' | 'error';

@Component({
  selector: 'fabui-3d-viewer',
  standalone: true,
  imports: [AsyncPipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './fabui-3d-viewer.component.html',
  styleUrls: ['./fabui-3d-viewer.component.scss', './fabui-3d-viewer-formatting-fix.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Viewer3DComponent {
  protected readonly authFacade = inject(MepAuthenticateFacade);
  readonly #config = inject(Viewer3DDataAccessConfig);
  private readonly viewerService = inject(Viewer3DService);
  private readonly viewer3DFacade = inject(Viewer3DFacade);
  private readonly destroyRef = inject(DestroyRef);

  /** Set on destroy so the async load() chain abandons a dead mount (see load()). */
  #destroyed = false;

  /** Drives the federation load lifecycle (replaces the old module-scope init). */
  readonly status = signal<RemoteStatus>('loading');

  /**
   * Fires when the <trb-fab-3d-viewer> element enters the DOM (i.e. once `status`
   * flips to 'ready' and the @case renders it). Using a setter sidesteps the
   * @ViewChild + control-flow chicken-and-egg.
   */
  @ViewChild('viewer')
  set viewer(ref: ElementRef<Fab3DViewerElement> | undefined) {
    if (ref?.nativeElement) {
      this.viewerService.attach(ref.nativeElement);
    }
  }

  constructor() {
    // Detach the root-scoped service from this mount's element/controller so a
    // later re-mount waits for the new remote instance instead of replaying the
    // disposed one.
    this.destroyRef.onDestroy(() => {
      this.#destroyed = true;
      this.viewerService.detach();
    });
    this.load();
  }

  async load(): Promise<void> {
    const remoteEntry = this.#config.remoteEntry; // Deployed/non-local use
    // const remoteEntry = `http://localhost:4800/mf-manifest.json`; // Local dev points directly at locally-served remote (nx serve fab-3d-viewer -> :4800)

    this.status.set('loading');
    try {
      await loadFab3DRemote(remoteEntry);
      this.status.set('ready');
      await this.viewerService.whenReady();
      // whenReady() can outlive this mount: if the component was destroyed while
      // waiting, it resolves with the NEXT mount's controller — do not command it.
      if (this.#destroyed) return;

      // Test 3D viewer using hardcoded params for now.
      //
      // PATTERN (fabui viewer state = NgRx): host/MF lifecycle
      // (attach/detach/whenReady/initialize) goes through Viewer3DService;
      // viewer COMMANDS go through Viewer3DFacade, which dispatches NgRx command
      // actions handled by the commands$ effect. UI ported over from
      // fabui-design should drive the viewer through the facade — never call the
      // service's command methods directly.
      this.viewerService.initialize({ projectId: '15dyEcZrScs', accountId: '', region: 'us' });
      this.viewer3DFacade.loadModel('Qmb6_PsR2PM');
      this.viewer3DFacade.loadModel('QvnKt7Ps8xY');
    } catch (error) {
      console.error('Fab 3D Viewer remote failed to load', error);
      this.status.set('error');
    }
  }

  retry(): void {
    void this.load();
  }
}
