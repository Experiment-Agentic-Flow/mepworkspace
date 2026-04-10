import { takeWhile } from 'rxjs/operators';
import {
  Directive,
  ElementRef,
  HostListener,
  Renderer2,
  Self,
  OnDestroy,
  Optional,
  Input,
  AfterViewInit,
  EventEmitter,
  Output,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[mepClearButton]',
  exportAs: 'mepClearButton',
  standalone: false,
})
export class ClearButtonDirective implements OnDestroy, AfterViewInit, OnChanges {
  $clearButton: HTMLElement;
  $hostField: HTMLElement;
  isAlive = true;
  @Input('alwaysShowClearButton') alwaysShowClearButton = false;
  @Output() clearButtonClicked = new EventEmitter<void>();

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

  constructor(
    private elementRef: ElementRef,
    private renderer: Renderer2,
    @Optional() @Self() private ngControl: NgControl
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    console.log(changes);
    if (changes['alwaysShowClearButton'] && !changes['alwaysShowClearButton'].firstChange) {
      if (changes['alwaysShowClearButton'].currentValue) {
        if (this.ngControl && this.ngControl.value) {
          this.showElement();
        }
      } else {
        this.hideElement();
      }
    }
  }

  ngAfterViewInit(): void {
    this.$hostField = this.elementRef.nativeElement;
    this.$clearButton = this.renderer.createElement('span') as HTMLElement;

    const clearButtonId = this.$hostField.id + 'ClearBtn';
    this.renderer.setAttribute(this.$clearButton, 'id', clearButtonId);
    this.renderer.setAttribute(this.$clearButton, 'data-test', clearButtonId);
    this.renderer.setAttribute(this.$clearButton, 'class', 'ticons ticons-clear clear-button hide-button');

    //when X button is pressed: clears the input value and the value of the ngControl
    this.$clearButton.addEventListener('click', () => {
      this.clearHandler();
    });

    this.$hostField.insertAdjacentElement('afterend', this.$clearButton);

    this.setupButtonPosition();

    if (this.ngControl) {
      if (this.ngControl.value && this.alwaysShowClearButton) {
        this.showElement();
      }
      //after form is submitted: hides the X button
      this.ngControl.control.valueChanges.pipe(takeWhile(() => this.isAlive)).subscribe(() => {
        const inputType = typeof this.ngControl.value;
        if (inputType !== 'number' && inputType !== 'string') {
          this.hideElement();
        } else if (inputType === 'string' && this.ngControl.value.length === 0) {
          this.hideElement();
        } else if (this.alwaysShowClearButton) {
          this.showElement();
        }
      });
    }
  }

  clearHandler() {
    if (this.ngControl) {
      this.ngControl.reset();
      this.$hostField.dispatchEvent(new CustomEvent('change', { bubbles: true }));

      //this is needed to detect the changes and show a confirmation dialog after clearing the control
      this.ngControl.control.markAsDirty();
    }
    // if host input is a dx control, dispatched event will be undefined if cleared programatically
    // https://js.devexpress.com/Documentation/ApiReference/UI_Components/dxTagBox/Configuration/#onValueChanged
    // so in order to identify when input cleared specifically with this clear button we need to use an emitter
    this.clearButtonClicked.emit();

    this.renderer.setProperty(this.$hostField, 'value', '');
    this.hideElement();
    this.$hostField.focus();
  }

  showElement() {
    if (this.$clearButton) {
      this.renderer.removeClass(this.$clearButton, 'hide-button');
    }
  }

  hideElement() {
    if (this.$clearButton) {
      this.renderer.addClass(this.$clearButton, 'hide-button');
    }
  }

  setupButtonPosition() {
    let clearButtonPosition = this.$clearButton.getBoundingClientRect().height;
    if (clearButtonPosition === 0) {
      clearButtonPosition = 16; // default size of clear Button is 16px
    }

    //get the middle of the clear Button
    clearButtonPosition = clearButtonPosition / 2;

    //get the height of the parent div (it might include label for example)
    const parentHeight = this.$hostField.parentElement.getBoundingClientRect().height;

    //get the height of the input field where clear Button is placed
    const hostFieldHeight = this.$hostField.getBoundingClientRect().height;

    //show clear Button in the middle of the input
    let fromTop = parentHeight - hostFieldHeight + (hostFieldHeight / 2 - clearButtonPosition);

    if (this.$hostField instanceof HTMLTextAreaElement) {
      //show clear Button in the top right corner
      fromTop = parentHeight - hostFieldHeight + clearButtonPosition;
    }

    this.renderer.setAttribute(this.$clearButton, 'style', `top: ${fromTop}px`);
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
