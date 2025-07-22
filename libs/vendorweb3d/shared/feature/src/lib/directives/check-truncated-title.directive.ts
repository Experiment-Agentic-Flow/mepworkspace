import {
  Directive,
  ElementRef,
  AfterViewInit,
  HostListener,
  OnDestroy,
  Output,
  EventEmitter,
} from '@angular/core';

@Directive({
  selector: '[mepCheckTruncatedTitle]',
  standalone: false,
})
export class CheckTruncatedTitleDirective implements AfterViewInit, OnDestroy {
  @Output() isTruncated = new EventEmitter<boolean>();

  private observer: MutationObserver;

  constructor(
    private el: ElementRef,
  ) {}

  ngAfterViewInit(): void {
    this.checkTruncation();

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

  @HostListener('window:resize')
  onResize(): void {
    this.checkTruncation();
  }

  private checkTruncation(): void {
    const element = this.el.nativeElement;
    const buffer = 1

    if (element.scrollWidth - element.offsetWidth > buffer) {
      this.isTruncated.emit(true);
    } else {
      this.isTruncated.emit(false);
    }
  }
}
