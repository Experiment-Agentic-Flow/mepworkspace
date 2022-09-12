import { Component, Input, OnInit } from '@angular/core';
import { BaseButton } from '../base-button';

// Icon button based on https://sites.google.com/trimble.com/twine-styleguide/components/buttons
@Component({
  // tslint:disable-next-line: component-selector
  selector: 'icon-button',
  templateUrl: './icon-button.component.html',
  styleUrls: ['./icon-button.component.css']
})
export class IconButtonComponent extends BaseButton implements OnInit{
  // Required
  @Input() icon: string;
  // Optional inputs
  // Input (exclusive) for pressed state
  // Color for pressed icon
  @Input() pressedColor: string;
  @Input() pressedIcon: string;
  // Show circle beneanth icon
  @Input() pressedCircle = false;
  // In some cases, circle shouldn't be shown
  @Input() shouldShowCircle = true;
  @Input() disabled = false;

  private readonly defaultColor = '#464B52';
  private _title = '';
  @Input() set title(value: string) {
    this._title = value;
  }
  get title() {
    return this.pressed && this.pressedTitle ? this.pressedTitle : this._title;
  }

  @Input() pressedTitle = '';
  @Input() pressed = false;
  @Input() fontColor: string;
  @Input() fontIcon = false;
  @Input() squareBackground = false;
  @Input() pressedSquare = false;

  hovering = false;
  focusing = false;

  constructor() {
    super();
  }

  // (ED - 020819) TODO: Can't a lot of this be handled in CSS?
  // It can.  Added style twine-icon-button which replicates most
  // this or can in the future, and can be applied directly to <i></i>.
  // This component may not really be needed.

  get showCircle() {
    return !this.disabled && this.shouldShowCircle && ((this.pressedCircle && this.pressed) || this.hovering || this.focusing);
  }

  get showIcon() {
    return this.pressed && this.pressedIcon ? this.pressedIcon : this.icon;
  }

  get showColor() {
    return this.pressed && this.pressedColor ? this.pressedColor : this.defaultColor;
  }

  get circleColor() {
    return this.hovering ? '#177DB6' : '#E2E2E7';
  }

  get circleOpacity() {
    return this.hovering ? 0.15 : 1;
  }

  get squareColorGreyBg() {
    return this.hovering ? '#B7B9C3' : '#CBCDD6';
  }
  //TODO
  get squareColorWhiteBg() {
    return this.hovering ? '#177DB6' : '';
  }

  ngOnInit() {
    // Uncomment when needed
    //if (!this.id)
    //    this.id = `ib${IconButtonComponent.idBase++}`;
  }

  onMouseOver() {
    if (!this.pressedCircle || !this.pressed) this.hovering = true;
  }

  onMouseLeave() {
    if (!this.pressedCircle || !this.pressed) this.hovering = false;
  }

  onFocus() {
    if (!this.pressedCircle || !this.pressed) this.focusing = true;
  }

  onFocusOut() {
    if (!this.pressedCircle || !this.pressed) this.focusing = false;
  }

  buttonClicked() {
    if (!this.disabled) {
      this.pressed = !this.pressed;
      if (!this.pressedSquare) {
      this.hovering = !this.hovering;
        if (this.hovering) {
           this.pressedCircle = !this.pressedCircle;
        }
        else if (this.pressedCircle) {
          this.focusing = !this.focusing;
          this.pressedSquare = !this.pressedSquare;
        }
      }
      else {
        this.hovering = !this.hovering
        if (!this.focusing) {
          this.focusing = !this.focusing;
        }
        this.focusing = !this.focusing;
      }
      super.buttonClicked();
    }
  }

  // DEBUG only
  //private static idBase = 0;
}
