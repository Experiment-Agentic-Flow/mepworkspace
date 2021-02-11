import { takeWhile } from 'rxjs/operators';
import { Directive, ElementRef, HostListener, OnInit, Renderer2, Self, OnDestroy } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[clearButton]',
  exportAs: 'clearButton',
})
export class ClearButtonDirective implements OnInit, OnDestroy {
  $clearButton: HTMLElement;
  $inputField: HTMLInputElement;
  isAlive = true;

  @HostListener('input', ['$event.target.value'])
  onValueChanged(value: string) {
    if (value && value.trim().length > 0) {
      this.showElement();
    } else {
      this.hideElement();
    }
  }

  @HostListener('keydown.escape')
  onEscapeKeyPressed() {
    this.clearHandler();
  }

  constructor(private elementRef: ElementRef, private renderer: Renderer2, @Self() private ngControl: NgControl) {}

  ngOnInit(): void {
    this.$inputField = this.elementRef.nativeElement as HTMLInputElement;
    this.$clearButton = this.renderer.createElement('span') as HTMLElement;

    const clearButtonId = this.$inputField.id + 'ClearBtn';
    this.renderer.setAttribute(this.$clearButton, 'id', clearButtonId);
    this.renderer.setAttribute(this.$clearButton, 'data-test', clearButtonId);
    this.renderer.setAttribute(this.$clearButton, 'style', 'display:none');
    this.renderer.setAttribute(this.$clearButton, 'class', 'ticons ticons-clear clear-button');

    //when X button is pressed: clears the input value and the value of the ngControl
    this.$clearButton.addEventListener('click', () => {
      this.clearHandler();
    });

    this.$inputField.insertAdjacentElement('afterend', this.$clearButton);

    if (this.ngControl) {
      //after form is submitted: hides the X button
      this.ngControl.control.valueChanges.pipe(takeWhile(() => this.isAlive)).subscribe(() => {
        if (!this.ngControl.value || this.ngControl.value.length == 0) {
          this.hideElement();
        }
      });
    }
  }

  clearHandler() {
    if (this.ngControl) {
      this.ngControl.reset();
      this.$inputField.dispatchEvent(new CustomEvent('change', { bubbles: true }));
    }
    this.renderer.setProperty(this.$inputField, 'value', '');
    this.hideElement();
  }

  showElement() {
    if (this.$clearButton) {
      this.renderer.setAttribute(this.$clearButton, 'style', 'display:block');
    }
  }

  hideElement() {
    if (this.$clearButton) {
      this.renderer.setAttribute(this.$clearButton, 'style', 'display:none');
    }
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
