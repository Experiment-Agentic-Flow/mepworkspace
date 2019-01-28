import { Directive, Input, Renderer2, ElementRef, OnChanges, SimpleChanges } from '@angular/core';
import { StyleProperties } from '@hcworkspace/persist';

const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"> ' +
  '<circle ' +
  'cx="50" cy="50" fill="none" stroke="#ff8b00" stroke-width="7" r="45" ' +
  'stroke-dasharray="212 72"> ' +
  '<animateTransform ' +
  'attributeName="transform" type="rotate" calcMode="paced" ' +
  'values="0 50 50;360 50 50" dur="0.8s" repeatCount="indefinite"> ' +
  '</animateTransform> ' +
  '</circle> ' +
  '</svg>';

@Directive({
  selector: '[mepBusy]'
})
export class BusyDirective implements OnChanges {
  constructor(elementRef: ElementRef, private renderer: Renderer2) {
    this.background = renderer.createElement('div');
    renderer.setAttribute(this.background, 'data-test', 'mep-busy-background');
    
    this.setStyle(this.background, {
      position: 'absolute',
      top: '0',
      right: '0',
      bottom: '0',
      left: '0',
      zIndex: '10000',
      opacity: '0.4',
      backgroundColor: '#EEEEEE'
    });

    this.spinner = renderer.createElement('div');
    renderer.setAttribute(this.spinner, 'data-test', 'mep-busy-spinner');
    this.setStyle(this.spinner, {
      position: 'absolute',
      top: '5px',
      right: '5px',
      bottom: '5px',
      left: '5px',
      zIndex: '10001',
      backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`,
      backgroundRepeat: 'no-repeat',
      backgroundPositionX: '50%'
    });

    this.setSpinnerSize(this.mepBusySize);
    this.setSpinnerPosition(this.mepBusyPosition);

    renderer.appendChild(elementRef.nativeElement, this.background);
    renderer.appendChild(elementRef.nativeElement, this.spinner);
  }

  private background: HTMLDivElement;
  private spinner: HTMLDivElement;

  @Input() mepBusy = false;
  @Input() mepBusySize: 'small' | 'medium' | 'large' = 'small';
  @Input() mepBusyPosition: 'centre' | 'top' = 'centre';

  ngOnChanges(changes: SimpleChanges) {

    if (changes['mepBusy']) {
      const display = changes['mepBusy'].currentValue ? 'block' : 'none';
      this.renderer.setStyle(this.background, 'display', display);
      this.renderer.setStyle(this.spinner, 'display', display);
    }

    if (changes['mepBusySize']) {
      this.setSpinnerSize(changes['mepBusySize'].currentValue);
    }

    if (changes['mepBusyPosition']) {
      this.setSpinnerPosition(changes['mepBusyPosition'].currentValue);
    }

    if (changes['mep']) {
      this.setSpinnerPosition(changes['mepBusyPosition'].currentValue);
    }
  }

  private setSpinnerSize(size: 'small' | 'medium' | 'large') {
    let maxHeight: number;

    switch (size) {
      case 'small':
        maxHeight = 24;
        break;
      case 'medium':
        maxHeight = 48;
        break;
      case 'large':
        maxHeight = 96;
        break;
    }

    this.renderer.setStyle(this.spinner, 'maxHeight', maxHeight + 'px');
  }

  private setCenterScreen() {
    this.renderer.setStyle(this.spinner, 'position', 'absolute');
    this.renderer.setStyle(this.spinner, 'top', '50%');
    this.renderer.setStyle(this.spinner, 'left', '50%');
    this.renderer.setStyle(this.spinner, 'transform', 'translate(-50%, -50%)');
  }

  private setSpinnerPosition(position: 'centre' | 'top') {
    let backgroundPositionY: string;

    switch (position) {
      case 'centre':
        backgroundPositionY = '50%';
        break;
      case 'top':
        backgroundPositionY = '0';
        break;
    }
    this.renderer.setStyle(this.spinner, 'backgroundPositionY', backgroundPositionY);
  }

  private setStyle(element: Element, style: { [prop: string]: string }) {
    for (const prop of Object.keys(style)) {
      this.renderer.setStyle(element, prop, style[prop]);
    }
  }
}
