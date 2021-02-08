import {
  Directive,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
} from '@angular/core';

@Directive({
  selector: '[clearButton]',
  exportAs: 'clearButton'
})
export class ClearButtonDirective implements OnInit,OnChanges {
  @Input() clearButton: any;
  
  @Output() inputClearChange = new EventEmitter();

  clearButtonId = this.elementRef.nativeElement.id + "ClearIcon";

  constructor(private elementRef: ElementRef) {

  }
  ngOnInit(): void {
    let inputField = this.elementRef.nativeElement as HTMLInputElement;
    let clearBtn = document.createElement('button') as HTMLElement;
    clearBtn.id = this.clearButtonId;

    clearBtn.addEventListener('click', () =>{
      this.elementRef.nativeElement.value = '';
      this.hideElement();
    } );

    clearBtn.setAttribute('style', 'display:none');
    clearBtn.setAttribute('type', 'button');
    clearBtn.className = 't-input-icon clear ticons ticons-clear';

    inputField.insertAdjacentElement('afterend', clearBtn);
  }

  //current input is used in order to detect changes
  ngOnChanges(): void {
    if (this.elementRef.nativeElement) {
      this.showElement();
    }
    if (!this.elementRef.nativeElement || this.elementRef.nativeElement.value == '') {
      this.hideElement();
    }
  }

  showElement() {
    let clearIcon = document.getElementById(this.clearButtonId);
    if (clearIcon) {
      clearIcon.removeAttribute('style');
      clearIcon.setAttribute('style', 'font-size: 16px; top: 21%; right: 1%;');
    }
  }

  hideElement() {
    let clearIcon = document.getElementById(this.clearButtonId);
    if (clearIcon) {
      clearIcon.setAttribute('style', 'display:none');
    }
  }
}
