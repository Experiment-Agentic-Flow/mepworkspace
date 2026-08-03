import { AsyncPipe } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  DestroyRef,
  ElementRef,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  signal,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import {
  BillOfMaterialsDataAccessConfig,
  BillOfMaterialsService,
  corsaRegionToTcRegion,
  Fab3DViewerElement,
  loadFab3DRemote,
} from '@hcworkspace/fabui/bill-of-materials/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

type ViewerStatus = 'loading' | 'ready' | 'error';

/**
 * Angular wrapper for the federated <trb-fab-3d-viewer> custom element.
 * Loads the remote viewer script, attaches the element to BillOfMaterialsService,
 * sets the auth token, and syncs model loading whenever modelIds changes.
 */
@Component({
  selector: 'fabui-3d-viewer',
  standalone: true,
  imports: [AsyncPipe],
  template: `
    @if (status() === 'ready') {
      <trb-fab-3d-viewer
        #viewerEl
        style="width:100%;height:100%;display:block;"
        [authToken]="authFacade.token$ | async"
      ></trb-fab-3d-viewer>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class Viewer3DComponent implements OnChanges, OnDestroy {
  @Input() tcProjectId: string | null = null;
  @Input() region: string | null = null;
  @Input() modelIds: string[] = [];

  protected readonly authFacade = inject(MepAuthenticateFacade);
  private readonly destroyRef = inject(DestroyRef);
  private readonly viewerService = inject(BillOfMaterialsService);
  private readonly config = inject(BillOfMaterialsDataAccessConfig);

  readonly status = signal<ViewerStatus>('loading');

  private pendingModelIds: string[] = [];

  constructor() {
    void this.load();
  }

  @ViewChild('viewerEl')
  set viewerEl(ref: ElementRef<Fab3DViewerElement> | undefined) {
    if (ref?.nativeElement) {
      this.viewerService.attach(ref.nativeElement);
      this.syncInit();
      this.syncModels([], this.pendingModelIds);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.status() !== 'ready') {
      // Stash for when the element is rendered
      this.pendingModelIds = this.modelIds;
      return;
    }
    if (changes['tcProjectId'] || changes['region']) {
      this.syncInit();
    }
    if (changes['modelIds']) {
      const prev: string[] = changes['modelIds'].previousValue ?? [];
      this.syncModels(prev, this.modelIds);
    }
  }

  ngOnDestroy(): void {
    this.viewerService.detach();
  }

  private async load(): Promise<void> {
    try {
      await loadFab3DRemote(this.config.remoteEntry);
      this.pendingModelIds = this.modelIds;
      this.status.set('ready');
    } catch (error) {
      console.error('[Viewer3DComponent] remote load failed', error);
      this.status.set('error');
    }
  }

  private syncInit(): void {
    if (this.tcProjectId && this.region) {
      this.viewerService.initialize({
        projectId: this.tcProjectId,
        accountId: '',
        region: corsaRegionToTcRegion(this.region),
      });
    }
  }

  private syncModels(prev: string[], next: string[]): void {
    const prevSet = new Set(prev);
    const nextSet = new Set(next);
    for (const id of prevSet) {
      if (!nextSet.has(id)) this.viewerService.unloadModel(id);
    }
    for (const id of nextSet) {
      if (!prevSet.has(id)) this.viewerService.loadModel(id, { fitToView: false });
    }
  }
}
