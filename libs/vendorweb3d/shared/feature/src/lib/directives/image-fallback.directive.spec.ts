import { ImageFallbackDirective } from './image-fallback.directive';
import { ElementRef } from '@angular/core';
import { DEFAULT_IMAGE } from '@hcworkspace/vendorweb3d/shared/model';

describe('ImageFallbackDirective', () => {
  let directive: ImageFallbackDirective;
  let elementRef: ElementRef;

  beforeEach(() => {
    elementRef = new ElementRef(document.createElement('img'));
    directive = new ImageFallbackDirective(elementRef);
  });

  it('should create an instance', () => {
    expect(directive).toBeTruthy();
  });

  it('should set the fallback image on error', () => {
    const imgElement: HTMLImageElement = elementRef.nativeElement;
    directive.mepImageFallback = 'fallback.jpg';
    directive.onError();
    const expectedUrl = `${location.protocol}//${location.host}/fallback.jpg`;
    expect(imgElement.src).toBe(expectedUrl);
  });

  it('should set the default image if no fallback is provided', () => {
    const imgElement: HTMLImageElement = elementRef.nativeElement;
    directive.mepImageFallback = '';
    directive.onError();
    const expectedUrl = `${location.protocol}//${location.host}${DEFAULT_IMAGE}`;
    expect(imgElement.src).toBe(expectedUrl);
  });
});
