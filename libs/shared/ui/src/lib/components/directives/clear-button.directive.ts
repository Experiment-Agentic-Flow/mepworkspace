import { takeWhile } from 'rxjs/operators';
import { Directive, ElementRef, HostListener, OnInit, Renderer2, Self, OnDestroy } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[clearButton]',
  exportAs: 'clearButton',
})
export class ClearButtonDirective implements OnInit, OnDestroy {
  CLEAR_BUTTON_ID = this.elementRef.nativeElement.id + 'ClearBtn';
  $clearButtonElement: HTMLElement;
  isAlive = true;

  constructor(private elementRef: ElementRef, private renderer: Renderer2, @Self() private ngControl: NgControl) {}

  ngOnInit(): void {
    const $inputField = this.elementRef.nativeElement as HTMLInputElement;
    const $clearButton = this.renderer.createElement('span') as HTMLElement;

    this.renderer.setAttribute($clearButton, 'id', this.CLEAR_BUTTON_ID);
    this.renderer.setAttribute($clearButton, 'style', 'display:none');
    this.renderer.setAttribute($clearButton, 'class', 't-input-icon ticons ticons-clear');

    $inputField.insertAdjacentElement('afterend', $clearButton);

    //when X button is pressed: clears the input value and the value of the ngControl
    $clearButton.addEventListener('click', () => {
      this.renderer.setProperty($inputField, 'value', '');
      if (this.ngControl) {
        this.ngControl.reset();
      }
      this.hideElement();
    });

    if (this.ngControl) {
      //after form is submitted: hides the X button
      this.ngControl.control.valueChanges.pipe(takeWhile(() => this.isAlive)).subscribe(() => {
        if (!this.ngControl.value || this.ngControl.value.length == 0) {
          this.hideElement();
        }
      });
    }

    this.$clearButtonElement = document.getElementById(this.CLEAR_BUTTON_ID);
  }

  @HostListener('input', ['$event.target.value'])
  onValueChanged(value: string) {
    if (value && value.trim().length > 0) {
      this.showElement();
    } else {
      this.hideElement();
    }
  }

  showElement() {
    if (this.$clearButtonElement) {
      this.renderer.removeAttribute(this.$clearButtonElement, 'style');
      this.renderer.setAttribute(this.$clearButtonElement, 'style', 'font-size: 16px; top: 25%; right: 10%;');
    }
  }

  hideElement() {
    if (this.$clearButtonElement) {
      this.renderer.setAttribute(this.$clearButtonElement, 'style', 'display:none');
    }
  }
  ngOnDestroy() {
    this.isAlive = false;
  }
}
