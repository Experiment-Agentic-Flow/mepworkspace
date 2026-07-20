import { Directive, ElementRef, AfterViewInit, OnDestroy, Output, EventEmitter, NgZone } from '@angular/core';

@Directive({
  selector: '[mepCheckTruncation]',
  standalone: false,
})
export class CheckTruncationDirective implements AfterViewInit, OnDestroy {
  @Output() isTruncated = new EventEmitter<boolean>();

  private observer: MutationObserver;
  constructor(
    private readonly el: ElementRef,
    private readonly ngZone: NgZone
  ) {}

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      Promise.resolve().then(() => {
        this.checkTruncation();
      });
    });

    this.observer = new MutationObserver(() => {
      this.checkTruncation();
    });

    this.observer.observe(this.el.nativeElement, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  // For the dynamic tooltip to work, the div that the directive is appplied to must have these CSS styles:
  // 1. a width set
  // 2. overflow: hidden
  // 3. text-overflow: ellipsis
  // 4. white-space: nowrap
  // These 4 stylings are what determine if the text is truncated with an ellipsis or not.
  checkTruncation(): void {
    setTimeout(() => {
      const element = this.el.nativeElement;
      const buffer = 1;
      const scrollWidth = element.scrollWidth;
      const offsetWidth = element.offsetWidth;

      if (scrollWidth === 0 && offsetWidth === 0) {
        setTimeout(() => this.checkTruncation(), 100); // keep calling function until valid sizes are obtained
        return;
      }

      // Main Logic
      // Using the stylings mentioned above on a div, this logic should use the DOM properties of scrollWidth and offsetWidth to help the directive determine if the text is truncated or not.
      if (scrollWidth - offsetWidth >= buffer) {
        // text is truncated with ellipsis
        this.ngZone.run(() => {
          this.isTruncated.emit(true); // enable tooltip
        });
      } else {
        // text is not truncated with ellipsis
        this.ngZone.run(() => {
          this.isTruncated.emit(false); // disable tooltip
        });
      }
    }, 50);
  }
}
