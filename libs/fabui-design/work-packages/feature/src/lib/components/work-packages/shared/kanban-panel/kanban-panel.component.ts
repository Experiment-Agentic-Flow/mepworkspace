import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  DestroyRef,
  ElementRef,
  NgZone,
  inject,
  input,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

@Component({
  selector: 'fabui-kanban-panel',
  standalone: true,
  imports: [CommonModule, ModusWcIconComponent],
  templateUrl: './kanban-panel.component.html',
  styleUrl: './kanban-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KanbanPanelComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly zone = inject(NgZone);

  readonly ariaLabel = input('Kanban board');

  readonly canScrollLeft = signal(false);
  readonly canScrollRight = signal(false);
  readonly hasBoard = signal(false);

  private resizeObserver: ResizeObserver | null = null;
  private boardElement: HTMLElement | null = null;
  private readonly onBoardScrollBound = (): void => {
    this.zone.run(() => this.updateScrollButtons());
  };

  @ContentChild('kanbanBoard', { read: ElementRef })
  set kanbanBoardRef(ref: ElementRef<HTMLElement> | undefined) {
    this.teardownBoardScroll();
    const el = ref?.nativeElement ?? null;
    this.boardElement = el;
    this.hasBoard.set(!!el);

    if (el) {
      this.setupBoardScroll(el);
    } else {
      this.canScrollLeft.set(false);
      this.canScrollRight.set(false);
    }
  }

  scrollBoard(direction: 'left' | 'right'): void {
    if (!this.boardElement) {
      return;
    }
    const scrollAmount = 320;
    this.boardElement.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  }

  refreshScrollButtons(): void {
    this.updateScrollButtons();
  }

  private setupBoardScroll(el: HTMLElement): void {
    el.addEventListener('scroll', this.onBoardScrollBound, { passive: true });
    this.destroyRef.onDestroy(() => {
      el.removeEventListener('scroll', this.onBoardScrollBound);
    });

    queueMicrotask(() => this.updateScrollButtons());

    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    this.zone.runOutsideAngular(() => {
      this.resizeObserver = new ResizeObserver(() => {
        this.zone.run(() => this.updateScrollButtons());
      });
      this.resizeObserver.observe(el);
    });

    this.destroyRef.onDestroy(() => {
      this.resizeObserver?.disconnect();
      this.resizeObserver = null;
    });
  }

  private teardownBoardScroll(): void {
    if (this.boardElement) {
      this.boardElement.removeEventListener('scroll', this.onBoardScrollBound);
    }
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.boardElement = null;
  }

  private updateScrollButtons(): void {
    const el = this.boardElement;
    if (!el) {
      this.canScrollLeft.set(false);
      this.canScrollRight.set(false);
      return;
    }
    this.canScrollLeft.set(el.scrollLeft > 0);
    this.canScrollRight.set(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }
}
