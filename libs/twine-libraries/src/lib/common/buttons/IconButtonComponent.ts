import { Component, Input } from "@angular/core";
import { BaseButton } from "./BaseButton"

// Icon button based on https://sites.google.com/trimble.com/twine-styleguide/components/buttons
@Component({
    selector: "icon-button",
    templateUrl: "./IconButtonComponent.html",
    styleUrls: [
        "./IconButtonComponent.css"
    ]
})
export class IconButtonComponent extends BaseButton {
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
    @Input() shouldShowCircle: boolean = true;

    private _title = "";
    @Input() set title(value: string) {
        this._title = value;
    }
    get title() {
        return !this.pressed ? this._title : this.pressedTitle;
    }

    @Input() pressedTitle = "";
    @Input() pressed = false;
    @Input() preventPressedToggle = false;
    @Input() fontColor: string;
    @Input() fontIcon = false;
    
    private hovering = false;
    private focusing = false;
    
    private readonly defaultColor = "#7B7A86";
    showColor = this.defaultColor;
    showIcon: string;

    constructor() {
        super();
    }

    // (ED - 020819) TODO: Can't a lot of this be handled in CSS?
    // It can.  Added style twine-icon-button which replicates most
    // this or can in the future, and can be applied directly to <i></i>.
    // This component may not really be needed.

    get showCircle() {
        return this.shouldShowCircle && (this.pressedCircle && this.pressed || this.hovering || this.focusing);
    }

    get circleColor() {
        return this.hovering ? "#177DB6" : "#E2E2E7";
    }

    get circleOpacity() {
        return this.hovering ? 0.15 : 0.5;
    }

    ngOnInit() {
        this.showIcon = this.pressed ? this.pressedIcon : this.icon;
        // Uncomment when needed
        //if (!this.id)
        //    this.id = `ib${IconButtonComponent.idBase++}`;
    }

    onMouseOver() {
        if (!this.pressedCircle || !this.pressed)
            this.hovering = true;
    }

    onMouseLeave() {
        if (!this.pressedCircle || !this.pressed)
            this.hovering = false;
    }

    onFocus() {
        if (!this.pressedCircle || !this.pressed)
            this.focusing = true;
    }

    onFocusOut() {
        if (!this.pressedCircle || !this.pressed)
            this.focusing = false;
    }

    buttonClicked() {
        if (! this.preventPressedToggle)
            this.pressed = !this.pressed;
        this.showColor = this.pressed && this.pressedColor ? this.pressedColor : this.defaultColor;
        this.showIcon = this.pressed && this.pressedIcon ? this.pressedIcon : this.icon;

        super.buttonClicked();
    }

    // DEBUG only
    //private static idBase = 0;
}
