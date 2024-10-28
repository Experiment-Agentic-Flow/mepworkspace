import { Directive, ElementRef, HostListener, Input } from '@angular/core';
import { DEFAULT_IMAGE } from '@hcworkspace/vendorweb3d/shared/model';

@Directive({
  selector: 'img[appImageFallback]',
})
export class ImageFallbackDirective {
  @Input() appImageFallback: string = '';

  constructor(private el: ElementRef) {}

  @HostListener('error')
  onError() {
    const element: HTMLImageElement = this.el.nativeElement;
    element.src = this.appImageFallback || DEFAULT_IMAGE;
  }
}
