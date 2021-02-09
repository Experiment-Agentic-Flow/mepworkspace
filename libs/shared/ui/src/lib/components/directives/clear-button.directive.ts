import { Directive, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';

@Directive({
  selector: '[clearButton]',
  exportAs: 'clearButton',
})
export class ClearButtonDirective implements OnInit, OnChanges {
  @Input() clearButton: any;

  @Output() onClearButtonPressed = new EventEmitter();

  clearButtonId = this.elementRef.nativeElement.id + 'ClearIcon';

  constructor(private elementRef: ElementRef) {}
  ngOnInit(): void {
    const inputField = this.elementRef.nativeElement as HTMLInputElement;
    const clearBtn = document.createElement('span') as HTMLElement;
    clearBtn.id = this.clearButtonId;

    clearBtn.addEventListener('click', () => {
      this.onClearButtonPressed.emit();
    });

    clearBtn.setAttribute('style', 'display:none');
    clearBtn.className = 't-input-icon clear ticons ticons-clear';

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
      clearIcon.removeAttribute('style');
      clearIcon.setAttribute('style', 'font-size: 16px; top: 21%; left: 90%;');
    }
  }

  hideElement() {
    const clearIcon = document.getElementById(this.clearButtonId);
    if (clearIcon) {
      clearIcon.setAttribute('style', 'display:none');
    }
  }
}
