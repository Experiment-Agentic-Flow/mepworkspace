import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  inject,
  input,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  IFabItem,
  AssemblyFacade,
  ViewerIntegrationService,
  ViewerSceneOverlayService,
  ViewerStateMachineService,
  getBoundCenter,
} from '@hcworkspace/fabui-design/shared/data-access';
import type { Bound3d } from '@hcworkspace/fabui-design/shared/data-access';

interface TagLayout {
  id: string;
  name: string;
  color: string;
  left: number;
  top: number;
}

@Component({
  selector: 'fabui-assembly-tags-overlay',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './assembly-tags-overlay.component.html',
  styleUrl: './assembly-tags-overlay.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssemblyTagsOverlayComponent implements OnInit, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly sceneOverlay = inject(ViewerSceneOverlayService);
  private readonly viewerIntegration = inject(ViewerIntegrationService);
  private readonly assemblyFacade = inject(AssemblyFacade);
  private readonly viewerStateMachine = inject(ViewerStateMachineService);

  readonly active = input(true);

  private readonly assemblies = toSignal(this.assemblyFacade.allAssemblies$, { initialValue: [] as IFabItem[] });

  protected readonly tagsVisible = computed(
    () => this.active() && this.viewerStateMachine.effectiveShowTags() !== 'off'
  );

  readonly layouts = signal<TagLayout[]>([]);
  readonly tagsFaded = signal(false);

  private rafId: number | null = null;
  private lastCameraSignature = '';
  private settleTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.scheduleTick();
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    if (this.settleTimer) {
      clearTimeout(this.settleTimer);
    }
  }

  private scheduleTick(): void {
    this.rafId = requestAnimationFrame(() => {
      this.tick();
      this.scheduleTick();
    });
  }

  private tick(): void {
    if (!this.tagsVisible()) {
      this.layouts.set([]);
      return;
    }

    const el = this.host.nativeElement;
    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) {
      return;
    }

    const viewer = this.viewerIntegration.getViewerInstance();
    const cam = viewer?.camera as { matrixWorld?: { elements: Float32Array | number[] } } | undefined;
    const sig = cam?.matrixWorld?.elements ? `${cam.matrixWorld.elements[0]}:${cam.matrixWorld.elements[13]}` : '';
    if (sig !== this.lastCameraSignature) {
      this.lastCameraSignature = sig;
      this.tagsFaded.set(true);
      if (this.settleTimer) clearTimeout(this.settleTimer);
      this.settleTimer = setTimeout(() => this.tagsFaded.set(false), 200);
    }

    const list = this.assemblies().filter((a) => a.dimensions && (a.itemIds?.length ?? 0) > 0);
    const raw: TagLayout[] = [];

    for (const a of list) {
      const center = getBoundCenter(a.dimensions as Bound3d);
      const pt = this.sceneOverlay.worldToScreen(
        { x: center.x, y: center.y, z: center.z },
        rect
      );
      if (!pt) continue;
      raw.push({
        id: a.id,
        name: a.name,
        color: a.assemblyColor ?? '#6a6e79',
        left: pt.x,
        top: pt.y,
      });
    }

    raw.sort((x, y) => x.top - y.top);
    const tagHeight = 22;
    const gap = 4;
    for (let i = 1; i < raw.length; i++) {
      if (raw[i].top - raw[i - 1].top < tagHeight + gap) {
        raw[i].top = raw[i - 1].top + tagHeight + gap;
      }
    }

    this.layouts.set(raw);
  }
}
