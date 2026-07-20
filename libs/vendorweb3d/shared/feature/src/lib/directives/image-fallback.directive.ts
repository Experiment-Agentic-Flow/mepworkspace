import { Directive, ElementRef, HostListener, Input } from '@angular/core';
import { DEFAULT_IMAGE } from '@hcworkspace/vendorweb3d/shared/model';

@Directive({
  selector: 'img[mepImageFallback]',
  standalone: false,
})
export class ImageFallbackDirective {
  @Input() mepImageFallback: string = '';

  constructor(private readonly el: ElementRef) {}

  @HostListener('error')
  onError() {
    const element: HTMLImageElement = this.el.nativeElement;
    element.src = this.mepImageFallback || DEFAULT_IMAGE;
  }
}
