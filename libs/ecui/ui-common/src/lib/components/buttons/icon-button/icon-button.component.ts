/* eslint-disable @typescript-eslint/no-inferrable-types */
import { Component, Input, OnInit, OnChanges, SimpleChanges } from "@angular/core";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { KeyboardEventKey } from "../../common/keyboard";
import { BaseButton } from "../base-button";
import { NgClass, NgStyle } from "@angular/common";

// theere are the properties that control how the button is rendered
class RenderState {
  divHeight: string = "";
  title: string = "";
  isSvgIcon = false;
  disabled = false;

  iconName: string;
  iconColor: string;
  iconOpacity: string; // not used yet

  showHighlight = false;
  highlightClass: string;
  highlightColor: string;
  highlightOpacity: string;
}

// Icon button based on https://sites.google.com/trimble.com/twine-styleguide/components/buttons
@Component({
  selector: "icon-button",
  templateUrl: "./icon-button.component.html",
  styleUrls: ["./icon-button.component.css"],
  imports: [NgClass, NgStyle]
})
export class IconButtonComponent extends BaseButton implements OnChanges { //}, OnInit{
  // Required inputs
  // We do not expect these to change over the life of the button
  @Input() icon: string;      // name of the icon
  @Input() isSvgIcon = false; // we mostly use font icons, so the default here is false 
  @Input() title = "";        // all button should have tooltip!

  // Optional inputs
  // We expect these to change over the life of the button
  @Input() pressed: boolean = false; // for buttons that maintain a pressed/toggled-on/checked-on/etc state.  User of this component maintains pressed info, not the this component 
  @Input() disabled: boolean = false;

  // Optional inputs
  // We do not expect these to change over the life of the button
  @Input() isCircular = false;   // we switched to square buttons, so default here is false
  @Input() iconColor: string;    // optional different icon color (normally 'defaultColor')
  @Input() pressedIcon: string;  // optional different icon for pressed state
  @Input() pressedColor: string; // optional different icon color for pressed state
  @Input() pressedTitle = "";    // optional different title for pressed state
  @Input() disabledColor: string;
  @Input() invertSvg = false;
  
  public readonly highlightSquareClass = "highlight-square";
  public readonly highlightCircleClass = "highlight-circle";

  public readonly defaultDisabledColor = "lightgray";
 
  // NOTE: google sheets toolbar buttons - color:#137333 bkgdColor:#e6f4ea notselectedcolor: rgba(0,0,0,.7); hoverbk: f1f3f4
  // These colors are based on https://sites.google.com/trimble.com/twine-styleguide/components/buttons but there is no accounting for pressed state
  // public readonly defaultColor = "#7B7A86"; 
  // public readonly defaultPressedColor = "#404070"; 
  // public readonly defaultPressedBkgdColor = "#C0C0D0";
  // public readonly defaultHoverBkgdColor = "#177DB5"; 
  // public readonly defaultFocusBkgdColor = "#E2E2E7"; 

  //e6f4ea
  // a diff idea for coloring
  public readonly defaultColor = "#464B52"; // darkish grey
  public readonly defaultPressedColor = "#404070"; // darkish blue
  public readonly defaultPressedBkgdColor = "#C0C0D0 "; // light background 
  public readonly defaultHoverBkgdColor = "#B1B1C5"; // lighter background  
  public readonly defaultFocusBkgdColor = "#CBCDD6 "; // lightest background 

  public readonly defaultPressedOpacity = "1.0"; 
  public readonly defaultHoverOpacity = "0.50"; 
  public readonly defaultFocusOpacity = "0.50"; 
  
  
  public state = new RenderState();
  public hovering = false;
  public focused = false;
  public clickCount = 0;

  constructor() {
    super();
  }
  
  // the HTML reads properties exclusively from the render state
  setRenderState() {
      this.state.isSvgIcon = this.isSvgIcon;
      this.state.title = this.pressed && this.pressedTitle ? this.pressedTitle : this.title;
      this.state.iconName = this.pressed && this.pressedIcon ? this.pressedIcon : this.icon;
      this.state.disabled = this.disabled;

      // not used yet
      this.state.iconOpacity = "1.0";

      this.state.iconColor = this.iconColor ? this.iconColor : this.defaultColor;
      if (this.disabled)
          this.state.iconColor = this.disabledColor ?? this.defaultDisabledColor;
      else if (this.pressed)
          this.state.iconColor = this.pressedColor ? this.pressedColor : this.defaultPressedColor;

      this.state.showHighlight = ! this.disabled && (this.pressed || this.hovering || this.focused);
      if (this.state.showHighlight) {
          this.state.highlightClass = this.isCircular ? this.highlightCircleClass : this.highlightSquareClass;
          if (this.hovering) {
              this.state.highlightColor = this.defaultHoverBkgdColor;
              this.state.highlightOpacity = this.defaultHoverOpacity;
          } else if (this.pressed) {
              this.state.highlightColor = this.defaultPressedBkgdColor;
              this.state.highlightOpacity = this.defaultPressedOpacity;
          } else if (this.focused) {
              this.state.highlightColor = this.defaultFocusBkgdColor;
              this.state.highlightOpacity = this.defaultFocusOpacity;
          }
      }
  }


  // (ED - 020819) TODO: Can't a lot of this be handled in CSS?
  // It can.  Added style twine-icon-button which replicates most
  // this or can in the future, and can be applied directly to <i></i>.
  // This component may not really be needed.



  // ngOnInit() {
  //   // Uncomment when needed
  //   //if (!this.id)
  //   //    this.id = `ib${IconButtonComponent.idBase++}`;
  // }

  ngOnChanges(changes: SimpleChanges) {
      const keys = changes ? Object.keys(changes) : []; 
      if (keys.length > 0) {
          const disabledKey = FieldPath.nameof<IconButtonComponent>("disabled");
          if (changes[disabledKey]) {
              // the disabled state has changed.  If we are disabling the button, make sure we turn off 'hovering' and 'focused', since those cannot apply 
              const wasDisabled = changes[disabledKey].previousValue as boolean;
              const isDisabled = changes[disabledKey].currentValue as boolean;
              if ( ! wasDisabled && isDisabled) {
                  this.focused = false;
                  this.hovering = false;
              }
          }
        
          // set state anytime a property changes
          this.setRenderState();
      }

  }

  onMouseOver() {
    if (!this.disabled) {
      const oldValue = this.hovering;
      this.hovering = true;
      if (this.hovering != oldValue)
          this.setRenderState();
    }
  }

  onMouseLeave() {
    if (!this.disabled) {
      const oldValue = this.hovering;
      this.hovering = false;
      if (this.hovering != oldValue)
          this.setRenderState();
    }
  }

  // onMouseDown() {
  // }

  // onMouseUp() {
  // }

  onFocus() {
      const oldValue = this.focused;
      this.focused = true;
      if (this.focused != oldValue)
          this.setRenderState();
  }

  onFocusOut() {
    const oldValue = this.focused;
    this.focused = false;
    if (this.focused != oldValue)
        this.setRenderState();
  }

  onKeyUpItem(event: KeyboardEvent, name: string) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
        this.buttonClicked(event);
    }
  }

  buttonClicked(event: Event) {
    if (!this.disabled) {
        ++this.clickCount;
        super.buttonClicked(event);
    }
  }

  // DEBUG only
  //private static idBase = 0;
}
