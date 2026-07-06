import { AsyncPipe } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, inject, OnDestroy, signal, ViewChild } from '@angular/core';
import { Fab3DViewerElement, Viewer3DDataAccessConfig, Viewer3DService } from '@hcworkspace/fabui/viewer3D/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { loadFab3DRemote } from './fab-3d-remote-loader';

type RemoteStatus = 'loading' | 'ready' | 'error';

@Component({
  selector: 'fabui-3d-viewer',
  standalone: true,
  imports: [AsyncPipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './fabui-3d-viewer.component.html',
  styleUrls: ['./fabui-3d-viewer.component.scss', './fabui-3d-viewer-formatting-fix.scss'],
})
export class Viewer3DComponent implements OnDestroy {
  readonly authFacade = inject(MepAuthenticateFacade);
  readonly #config = inject(Viewer3DDataAccessConfig);
  private readonly viewerService = inject(Viewer3DService);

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
    this.load();
  }

  async load(): Promise<void> {
    const remoteEntry = this.#config.remoteEntry;  // Deployed/non-local use
    // const remoteEntry = `http://localhost:4800/mf-manifest.json`; // Local dev points directly at locally-served remote (nx serve fab-3d-viewer -> :4800)

    this.status.set('loading');
    try {
      await loadFab3DRemote(remoteEntry);
      this.status.set('ready');
      await this.viewerService.whenReady();

      // Test 3D viewer using hardcoded params for now
      this.viewerService.initialize({ projectId: '15dyEcZrScs', accountId: '', region: 'us' });
      this.viewerService.loadModel('Qmb6_PsR2PM');
      this.viewerService.loadModel('QvnKt7Ps8xY');
    } catch (error) {
      console.error('Fab 3D Viewer remote failed to load', error);
      this.status.set('error');
    }
  }

  retry(): void {
    void this.load();
  }

  /**
   * Detach the root-scoped service from this mount's element/controller so a
   * later re-mount waits for the new remote instance instead of replaying the
   * disposed one.
   */
  ngOnDestroy(): void {
    this.viewerService.detach();
  }
}
