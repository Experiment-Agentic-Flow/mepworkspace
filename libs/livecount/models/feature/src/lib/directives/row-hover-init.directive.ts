import { afterNextRender, Directive, ElementRef, inject, input, OnDestroy, output, Renderer2 } from '@angular/core';

/**
 * Attaches mouseenter/mouseleave listeners to the nearest ancestor matching
 * `ancestorSelector` and emits `rowHoverChange` when hover state changes.
 *
 * Useful when the host element is rendered inside a container that Angular
 * cannot traverse via `:host-context` or `@ViewChild` — for example, inside
 * third-party grid or table rows where the component host lives outside the
 * rendered cell DOM. Listeners are set up after the element is attached to
 * the document and cleaned up when the directive is destroyed.
 *
 * @example
 * <button mepRowHoverInit ancestorSelector=".grid-row" (rowHoverChange)="isHovered.set($event)">
 * <div mepRowHoverInit ancestorSelector=".my-custom-row" (rowHoverChange)="isHovered.set($event)">
 */
@Directive({ selector: '[mepRowHoverInit]', standalone: true })
export class RowHoverInitDirective implements OnDestroy {
  readonly ancestorSelector = input.required<string>();
  readonly rowHoverChange = output<boolean>();

  private readonly cleanupFns: (() => void)[] = [];

  constructor() {
    const el = inject(ElementRef<HTMLElement>);
    const renderer = inject(Renderer2);

    afterNextRender(() => {
      const row = el.nativeElement.closest(this.ancestorSelector());
      if (row) {
        this.cleanupFns.push(
          renderer.listen(row, 'mouseenter', () => this.rowHoverChange.emit(true)),
          renderer.listen(row, 'mouseleave', () => this.rowHoverChange.emit(false))
        );
      }
    });
  }

  ngOnDestroy(): void {
    this.cleanupFns.forEach((fn) => fn());
  }
}
