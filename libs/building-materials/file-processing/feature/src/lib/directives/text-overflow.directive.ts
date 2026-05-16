import { AfterViewInit, Directive, ElementRef, inject, signal } from '@angular/core';

@Directive({
  selector: '[mepTextOverflow]',
  exportAs: 'textOverflow',
  standalone: true,
})
export class TextOverflowDirective implements AfterViewInit {
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly isOverflowing = signal(false);

  ngAfterViewInit(): void {
    setTimeout(() => {
      const el = this.host.nativeElement;
      this.isOverflowing.set(el.scrollWidth > el.clientWidth);
    });
  }
}
