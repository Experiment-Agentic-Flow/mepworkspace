import { Directive, Input, Renderer2, ElementRef, OnChanges, SimpleChanges } from '@angular/core';

@Directive({
  selector: '[mepSpinner]',
  standalone: false,
})
export class SpinnerDirective implements OnChanges {
  constructor(
    elementRef: ElementRef,
    private renderer: Renderer2
  ) {
    this.background = renderer.createElement('div');
    renderer.setAttribute(this.background, 'data-test', 'mep-spinner-background');
    renderer.setAttribute(this.background, 'class', 'mep-spinner-background');

    this.spinner = renderer.createElement('div');
    renderer.setAttribute(this.spinner, 'data-test', 'mep-spinner');
    renderer.setAttribute(this.spinner, 'class', 'mep-spinner');

    this.spinnerChildren = Array(3)
      .fill(null)
      .map(() => renderer.createElement('div'));

    for (const child of this.spinnerChildren) {
      renderer.setAttribute(child, 'data-test', `mep-spinner div:nth-child(${this.spinnerChildren.indexOf(child)})`);
      renderer.setAttribute(child, 'class', `mep-spinner div:nth-child(${this.spinnerChildren.indexOf(child)})`);
      renderer.appendChild(this.spinner, child);
    }

    this.spinnerText = renderer.createElement('div');
    renderer.setAttribute(this.spinnerText, 'data-test', 'mep-spinner-text');
    renderer.setAttribute(this.spinnerText, 'class', 'mep-spinner-text');

    this.setSpinnerSize(this.mepSpinnerSize);
    this.setSpinnerPosition(this.mepSpinnerPosition);
    this.setSpinnerText(this.mepSpinnerText);

    renderer.appendChild(elementRef.nativeElement, this.background);
    renderer.appendChild(elementRef.nativeElement, this.spinner);
    renderer.appendChild(elementRef.nativeElement, this.spinnerText);
  }

  private background: HTMLDivElement;
  private spinner: HTMLDivElement;
  private spinnerChildren: HTMLDivElement[];
  private spinnerText: HTMLDivElement;

  @Input() mepSpinner = false;
  @Input() mepSpinnerSize: 'small' | 'medium' | 'large' = 'small';
  @Input() mepSpinnerPosition: 'centre' | 'top' = 'centre';
  @Input() mepSpinnerText = '';

  ngOnChanges(changes: SimpleChanges) {
    if (changes['mepSpinner']) {
      const display = changes['mepSpinner'].currentValue ? 'block' : 'none';
      this.renderer.setStyle(this.background, 'display', display);
      this.renderer.setStyle(this.spinner, 'display', display);
      this.renderer.setStyle(this.spinnerText, 'display', display);
    }

    if (changes['mepSpinnerSize']) {
      this.setSpinnerSize(changes['mepSpinnerSize'].currentValue);
      this.setSpinnerText(this.mepSpinnerText);
    }

    if (changes['mepSpinnerPosition']) {
      this.setSpinnerPosition(changes['mepSpinnerPosition'].currentValue);
      this.setSpinnerText(this.mepSpinnerText);
    }

    if (changes['mepSpinnerText']) {
      this.setSpinnerText(changes['mepSpinnerText'].currentValue);
      this.setSpinnerPosition(this.mepSpinnerPosition);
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

    for (const child of this.spinnerChildren) {
      this.renderer.setStyle(child, 'height', maxHeight + 'px');
      this.renderer.setStyle(child, 'width', maxHeight + 'px');
    }
  }

  private setSpinnerPosition(position: 'centre' | 'top') {
    let positionY: string;
    const positionX = this.mepSpinnerText === '' ? '50%' : '35%';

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

    for (const child of this.spinnerChildren) {
      this.renderer.setStyle(child, 'top', '0%');
      this.renderer.setStyle(child, 'left', '0%');
    }

    // shift the busy element center to align with center parent
    this.renderer.setStyle(this.spinner, 'transform', `translate(-${positionX}, -${positionY})`);
  }

  private setSpinnerText(text: string) {
    if (text === '') {
      this.renderer.setStyle(this.spinnerText, 'display', 'none');
      return;
    }

    this.renderer.setProperty(this.spinnerText, 'innerText', text);

    this.renderer.setStyle(this.spinnerText, 'color', 'black');
    this.renderer.setStyle(this.spinnerText, 'font-weight', 'bold');

    let fontSize: string;
    switch (this.mepSpinnerSize) {
      case 'small':
        fontSize = '12px';
        break;
      case 'medium':
        fontSize = '16px';
        break;
      case 'large':
        fontSize = '24px';
        break;
    }
    this.renderer.setStyle(this.spinnerText, 'font-size', fontSize);

    let positionY: string;
    const positionX = '40%';
    switch (this.mepSpinnerPosition) {
      case 'centre':
        positionY = '48%';
        break;
      case 'top':
        positionY = '0px';
        break;
    }

    this.renderer.setStyle(this.spinnerText, 'position', 'absolute');
    this.renderer.setStyle(this.spinnerText, 'top', positionY);
    this.renderer.setStyle(this.spinnerText, 'left', positionX);
  }
}
