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
import {
  AssemblyViewerOverlayStateService,
  ViewerSceneOverlayService,
} from '@hcworkspace/fabui-design/shared/data-access';
import type { Bound3d } from '@hcworkspace/fabui-design/shared/data-access';

interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** 12 edges of an axis-aligned box (indices into corner array). */
const BOX_EDGE_INDEX_PAIRS: ReadonlyArray<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];

@Component({
  selector: 'fabui-assembly-bounding-box-overlay',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './assembly-bounding-box-overlay.component.html',
  styleUrl: './assembly-bounding-box-overlay.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssemblyBoundingBoxOverlayComponent implements OnInit, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly sceneOverlay = inject(ViewerSceneOverlayService);
  private readonly overlayState = inject(AssemblyViewerOverlayStateService);

  readonly active = input(true);

  protected readonly visible = computed(
    () => this.active() && this.overlayState.showBoundingBoxWireframe() && !!this.overlayState.previewBoundingBox()
  );

  readonly segments = signal<Segment[]>([]);
  readonly dimensionLabel = signal<string>('');

  private rafId: number | null = null;

  ngOnInit(): void {
    this.scheduleTick();
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
  }

  private scheduleTick(): void {
    this.rafId = requestAnimationFrame(() => {
      this.tick();
      this.scheduleTick();
    });
  }

  private tick(): void {
    if (!this.visible()) {
      this.segments.set([]);
      this.dimensionLabel.set('');
      return;
    }

    const el = this.host.nativeElement;
    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) {
      return;
    }

    const box = this.overlayState.previewBoundingBox() as Bound3d;
    const corners = cornersFromBound(box);
    const projected: Array<{ x: number; y: number } | null> = corners.map((c) =>
      this.sceneOverlay.worldToScreen({ x: c.x, y: c.y, z: c.z }, rect)
    );

    const segs: Segment[] = [];
    for (const [a, b] of BOX_EDGE_INDEX_PAIRS) {
      const pa = projected[a];
      const pb = projected[b];
      if (pa && pb) {
        segs.push({ x1: pa.x, y1: pa.y, x2: pb.x, y2: pb.y });
      }
    }
    this.segments.set(segs);

    const dx = Math.abs(box.max.x - box.min.x);
    const dy = Math.abs(box.max.y - box.min.y);
    const dz = Math.abs(box.max.z - box.min.z);
    this.dimensionLabel.set(`${dx.toFixed(2)} × ${dy.toFixed(2)} × ${dz.toFixed(2)} m`);
  }
}

function cornersFromBound(b: Bound3d): Array<{ x: number; y: number; z: number }> {
  const { min, max } = b;
  return [
    { x: min.x, y: min.y, z: min.z },
    { x: max.x, y: min.y, z: min.z },
    { x: max.x, y: max.y, z: min.z },
    { x: min.x, y: max.y, z: min.z },
    { x: min.x, y: min.y, z: max.z },
    { x: max.x, y: min.y, z: max.z },
    { x: max.x, y: max.y, z: max.z },
    { x: min.x, y: max.y, z: max.z },
  ];
}
