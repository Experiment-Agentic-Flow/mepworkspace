import { Directive, ElementRef, AfterViewInit, HostListener, OnDestroy, Output, EventEmitter } from '@angular/core';

@Directive({
  selector: '[mepCheckTruncation]',
  standalone: false,
})
export class CheckTruncationDirective implements AfterViewInit, OnDestroy {
  @Output() isTruncated = new EventEmitter<boolean>();

  private observer: MutationObserver;
  constructor(private el: ElementRef) {}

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
    const buffer = 1;
    const scrollWidth = element.scrollWidth;
    const offsetWidth = element.offsetWidth;
    //console.log("scrollWidth: ", scrollWidth, " offsetWidth: ", offsetWidth);

    
    if (scrollWidth === 0 && offsetWidth === 0) {
      //console.log("sizes are 0, scheduling retry");
    
      setTimeout(() => (this.checkTruncation()), 1) ; // keep calling function until valid sizes are obtained
    }

    if (scrollWidth - offsetWidth >= buffer) {
      this.isTruncated.emit(true);
      console.log('emitting true');
    } else {
      this.isTruncated.emit(false);
      console.log('emitting false');
    }
  }
}
