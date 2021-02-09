import { Directive, ElementRef, Input, OnChanges, OnInit, Renderer2 } from '@angular/core';

@Directive({
  selector: '[clearButton]',
  exportAs: 'clearButton',
})
export class ClearButtonDirective implements OnInit, OnChanges {
  @Input() clearButton: any;

  clearButtonId = this.elementRef.nativeElement.id + 'ClearIcon';

  constructor(private elementRef: ElementRef, private renderer: Renderer2) {}
  ngOnInit(): void {
    const inputField = this.elementRef.nativeElement as HTMLInputElement;
    const clearBtn =this.renderer.createElement('span') as HTMLElement;
    this.renderer.setAttribute(clearBtn, 'id', this.clearButtonId);

    clearBtn.addEventListener('click', () => {
      this.renderer.setProperty(this.elementRef.nativeElement, 'value', '');
      this.hideElement();
    });

    this.renderer.setAttribute(clearBtn,'style', 'display:none');
    this.renderer.setAttribute(clearBtn,'class', 't-input-icon clear ticons ticons-clear'); 

    inputField.insertAdjacentElement('afterend', clearBtn);
  }

  //current input is used in order to detect changes
  ngOnChanges(): void {
    if (this.elementRef.nativeElement) {
      this.showElement();
    }
    if (!this.elementRef.nativeElement || this.elementRef.nativeElement.value === '') {
      this.hideElement();
    }
  }

  showElement() {
    const clearIcon = document.getElementById(this.clearButtonId);
    if (clearIcon) {
      this.renderer.removeAttribute(clearIcon, 'style');
      this.renderer.setAttribute(clearIcon, 'style', 'font-size: 16px; top: 21%; left: 90%;')
    }
  }

  hideElement() {
    const clearIcon = document.getElementById(this.clearButtonId);
    if (clearIcon) {
      this.renderer.setAttribute(clearIcon, 'style', 'display:none');
    }
  }
}
