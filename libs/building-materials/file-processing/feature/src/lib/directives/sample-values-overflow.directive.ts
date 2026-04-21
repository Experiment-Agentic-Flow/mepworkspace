import { AfterViewInit, Directive, ElementRef, inject, signal } from '@angular/core';

@Directive({
  selector: '[mepSampleValuesOverflow]',
  exportAs: 'sampleValuesOverflow',
  standalone: true,
})
export class SampleValuesOverflowDirective implements AfterViewInit {
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly collapsedSampleValues = signal<Record<string, boolean>>({});
  readonly visibleValuesCount = signal<Record<string, number>>({});

  ngAfterViewInit(): void {
    setTimeout(() => this.initializeDisplayState(), 100);
  }

  private initializeDisplayState(): void {
    const container = this.host.nativeElement.querySelector('[data-row-id]') as HTMLElement | null;
    if (!container) return;

    const rowId = container.getAttribute('data-row-id');
    if (!rowId) {
      return;
    }

    if (container.scrollWidth <= container.clientWidth) {
      return;
    }

    const chips = Array.from(container.querySelectorAll('.sample-chip')) as HTMLElement[];
    if (chips.length <= 1) {
      return;
    }

    const overflowAmount = container.scrollWidth - container.clientWidth;
    const avgChipWidth = container.scrollWidth / chips.length;
    const moreButtonWidth = 40;
    const itemsToHide = Math.ceil((overflowAmount + moreButtonWidth) / avgChipWidth);

    const visibleCount = Math.max(1, chips.length - itemsToHide);

    this.collapsedSampleValues.update((prev) => ({ ...prev, [rowId]: true }));
    this.visibleValuesCount.update((prev) => ({ ...prev, [rowId]: visibleCount }));
  }
}
