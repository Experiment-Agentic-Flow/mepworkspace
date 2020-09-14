import { Directive, ElementRef, OnInit, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { createFocusTrap, FocusTrap, Options } from 'focus-trap';

@Directive({
  selector: '[mepFocusTrap]',
  exportAs: 'mepFocusTrap',
})
export class FocusTrapDirective implements OnInit, OnChanges {

  /* Determines whether or not the focus trap is active. Basically this is THE On/Off switch. Default = false.
  * You will need to hook this up with whatever boolean value the caller uses to determine if the trap is to be activated.
  * e.g.  <div mepFocusTrap [canActivate]="canOpenModal">
  * Considering if the above div is a modal and the canOpenModal determines its visibility, then when the modal is displayed, the focusTrap is also activated.
  * And vice-versa
  * */
  @Input() public canActivate: boolean = false;

  /* Whether pressing 'Escape' key within the focused element deactivates the trap. Default = true */
  @Input() public escapeDeactivates: boolean = true;

  /* Whether clicking outside the focused element deactivates the trap. Default = true */
  @Input() public clickOutsideDeactivates: boolean = true;

  /* Whether to return focus to the caller element that activated the trap when the trap deactivates. Default = true */
  @Input() public returnFocusOnDeactivate: boolean = true;

  /* Override the first element that gets focus when the trap is activated. Defaults to the first focusable element within the focused container/element */
  @Input() public initialFocus: string | HTMLElement;

  /* Provide the element that should get the focus if there aren't any focusable elements within the focused container */
  @Input() public fallbackFocus: string | HTMLElement;

  /* Provide the element that should get the focus if there aren't any focusable elements within the focused container */
  @Input() public initActivated: boolean = true;



  /* Emits an event when the focus trap is activated.  */
  @Output() public activate = new EventEmitter();

  /* Emits an event when the focus trap is deactivated.  */
  @Output() public deactivate = new EventEmitter();

  private _focusTrap: FocusTrap;

  ngOnInit() { }

  public activateFocusTrap() {
    const options: Options = {
      onActivate: () => this.activate.emit(),
      onDeactivate: () => this.deactivate.emit(),
      escapeDeactivates: this.escapeDeactivates,
      clickOutsideDeactivates: this.clickOutsideDeactivates,
      returnFocusOnDeactivate: this.returnFocusOnDeactivate,
      initialFocus: this.initialFocus,
      fallbackFocus: this.fallbackFocus
    };
    
    const focusTrap: FocusTrap = this._focusTrap = createFocusTrap(this.elementRef.nativeElement, options);
    if (this.canActivate && this.initActivated) {
      focusTrap.activate();
    }
  }

  public deactivateFocusTrap() {
    if (this._focusTrap){
      this._focusTrap.deactivate();
    }
  }

  public pause() {
    this._focusTrap.pause();
  }

  public unpause() {
    this._focusTrap.unpause();
  }

  constructor(private elementRef: ElementRef) { }

  ngOnChanges(changes: import("@angular/core").SimpleChanges): void {
    if (this.canActivate) {
      this.activateFocusTrap();
      return;
    }
    this.deactivateFocusTrap();
  }
}