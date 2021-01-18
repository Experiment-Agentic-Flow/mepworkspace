import { Directive, Input, Renderer2, ElementRef, OnChanges, SimpleChanges } from '@angular/core';

@Directive({
  selector: '[mepSpinner]'
})
export class SpinnerDirective implements OnChanges {
  constructor(elementRef: ElementRef, private renderer: Renderer2) {
    this.background = renderer.createElement('div');
    renderer.setAttribute(this.background, 'data-test', 'mep-busy-background');
    renderer.setAttribute(this.background, 'class', 'mep-busy-background');

    this.spinner = renderer.createElement('div');
    renderer.setAttribute(this.spinner, 'data-test', 'mep-spinner');
    renderer.setAttribute(this.spinner, 'class', 'mep-spinner');

    this.spinnerChildren = Array(3)
      .fill(null)
      .map(() => renderer.createElement('div'));

    for (let child of this.spinnerChildren) {
      debugger;
      renderer.setAttribute(child, 'data-test', `mep-spinner div:nth-child(${this.spinnerChildren.indexOf(child)})`);
      renderer.setAttribute(child, 'class', `mep-spinner div:nth-child(${this.spinnerChildren.indexOf(child)})`);
      renderer.appendChild(this.spinner, child);
    }

    this.setSpinnerSize(this.mepSpinnerSize);
    this.setSpinnerPosition(this.mepSpinnerPosition);

    renderer.appendChild(elementRef.nativeElement, this.background);
    renderer.appendChild(elementRef.nativeElement, this.spinner);
  }

  private background: HTMLDivElement;
  private spinner: HTMLDivElement;
  private spinnerChildren: HTMLDivElement[];

  @Input() mepSpinner = false;
  @Input() mepSpinnerSize: 'small' | 'medium' | 'large' = 'small';
  @Input() mepSpinnerPosition: 'centre' | 'top' = 'centre';

  ngOnChanges(changes: SimpleChanges) {
    if (changes['mepSpinner']) {
      const display = changes['mepSpinner'].currentValue ? 'block' : 'none';
      this.renderer.setStyle(this.background, 'display', display);
      this.renderer.setStyle(this.spinner, 'display', display);
    }

    if (changes['mepSpinnerSize']) {
      this.setSpinnerSize(changes['mepSpinnerSize'].currentValue);
    }

    if (changes['mepSpinnerPosition']) {
      this.setSpinnerPosition(changes['mepSpinnerPosition'].currentValue);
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

    this.renderer.setStyle(this.spinner, 'height', maxHeight + 'px');
    this.renderer.setStyle(this.spinner, 'width', maxHeight + 'px');

    for (let child of this.spinnerChildren) {
      this.renderer.setStyle(child, 'height', maxHeight + 'px');
      this.renderer.setStyle(child, 'width', maxHeight + 'px');
    }
  }

  private setSpinnerPosition(position: 'centre' | 'top') {
    debugger;
    let positionY: string;
    const positionX = '50%';

    switch (position) {
      case 'centre':
        positionY = '50%';
        break;
      case 'top':
        positionY = '0px';
        break;
    }

    // position top left corner of the busy element in relation to the parent element
    this.renderer.setStyle(this.spinner, 'top', positionY);
    this.renderer.setStyle(this.spinner, 'left', positionX);

    for (let child of this.spinnerChildren) {
      this.renderer.setStyle(child, 'top', '0%');
      this.renderer.setStyle(child, 'left', '0%');
    }

    // shift the busy element center to align with center parent
    this.renderer.setStyle(this.spinner, 'transform', `translate(-${positionX}, -${positionY})`);
  }
}
