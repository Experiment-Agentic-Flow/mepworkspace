import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  ViewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  corsaRegionToTcRegion,
  Fab3DViewerElement,
  loadFab3DRemote,
  Viewer3DDataAccessConfig,
  Viewer3DFacade,
  Viewer3DService,
} from '@hcworkspace/fabui/viewer3D/data-access';
import { TranslocoModule } from '@jsverse/transloco';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

type RemoteStatus = 'loading' | 'ready' | 'error';

@Component({
  selector: 'fabui-3d-viewer',
  standalone: true,
  imports: [AsyncPipe, TranslocoModule],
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

  // -- Inputs: the host (viewer-3d page) supplies the real project + models. --
  /** Trimble Connect project id (the project's `trimbleConnect.projectId`). */
  readonly tcProjectId = input<string | null>(null);
  /** Corsa TC region value (e.g. 'northAmerica'); mapped to a contract region code. */
  readonly region = input<string | null>(null);
  /** Trimble Connect account id (optional; usually empty). */
  readonly accountId = input<string>('');
  /** Trimble Connect model ids to keep loaded; diffed against what's loaded. */
  readonly modelIds = input<readonly string[]>([]);

  /** Set on destroy so the async load() chain abandons a dead mount (see load()). */
  #destroyed = false;

  /** True once the remote controller has bound (see Viewer3DFacade.ready$). */
  readonly #ready = toSignal(this.viewer3DFacade.ready$, { initialValue: false });
  /** Key of the last initialize() we sent, to skip redundant re-inits. */
  #lastInitKey: string | null = null;
  /** TC model ids we've told the viewer to load (for load/unload diffing). */
  readonly #loadedModelIds = new Set<string>();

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

    // Drive initialize() + model load/unload from the inputs, gated on ready$.
    // Commands issued before ready are dropped by the facade, so we (re)apply
    // everything whenever a remote instance signals ready. initialize goes
    // through the service (host/MF lifecycle); load/unload go through the facade
    // (NgRx command pattern) — never the controller directly.
    effect(() => {
      if (!this.#ready()) {
        this.#lastInitKey = null;
        this.#loadedModelIds.clear();
        return;
      }
      const tcProjectId = this.tcProjectId();
      if (!tcProjectId) return;

      const region = corsaRegionToTcRegion(this.region());
      const accountId = this.accountId();
      const initKey = `${tcProjectId}|${region}|${accountId}`;
      if (initKey !== this.#lastInitKey) {
        this.viewerService.initialize({ projectId: tcProjectId, accountId, region });
        this.#lastInitKey = initKey;
        // Switching project context unloads the previous project's models
        // remote-side, so our load tracking must reset too.
        this.#loadedModelIds.clear();
      }

      const desired = new Set(this.modelIds());
      for (const id of desired) {
        if (!this.#loadedModelIds.has(id)) {
          this.viewer3DFacade.loadModel(id);
          this.#loadedModelIds.add(id);
        }
      }
      for (const id of [...this.#loadedModelIds]) {
        if (!desired.has(id)) {
          this.viewer3DFacade.unloadModel(id);
          this.#loadedModelIds.delete(id);
        }
      }
    });

    this.load();
  }

  async load(): Promise<void> {
    const remoteEntry = this.#config.remoteEntry; // Deployed/non-local use
    // const remoteEntry = `http://localhost:4800/mf-manifest.json`; // Local dev points directly at locally-served remote (nx serve fab-3d-viewer -> :4800)

    this.status.set('loading');
    try {
      await loadFab3DRemote(remoteEntry);
      if (this.#destroyed) return;
      this.status.set('ready');
      // initialize() + model loading are driven reactively from the inputs once
      // the remote controller binds — see the effect in the constructor.
    } catch (error) {
      console.error('Fab 3D Viewer remote failed to load', error);
      this.status.set('error');
    }
  }

  retry(): void {
    void this.load();
  }
}
