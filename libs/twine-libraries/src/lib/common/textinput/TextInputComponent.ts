import {
    AfterViewInit, ChangeDetectorRef, Component, ElementRef, EventEmitter, Input,
    OnChanges, OnInit, Output, SimpleChanges, ViewChild,
} from "@angular/core"
import { Key } from "wijmo/wijmo"
import { TextInputLogic } from "./TextInputLogic"

@Component({
    selector: "text-input",
    templateUrl: "./TextInputComponent.html",
    styleUrls: [
        "./TextInputComponent.css"
    ]
})
export class TextInputComponent implements OnInit, OnChanges, AfterViewInit {

    @ViewChild('input', /* TODO: add static flag */ { read: ElementRef, static: false }) input: ElementRef;

    @Input() id: string;
    // TODO: Wrap A6's FormControl inside TIL
    @Input() textInput: TextInputLogic;
    @Input() placeHolder: string;
    @Input() set title(value: string) { this._title = value; }
    @Input() maxLength: number;
    @Input() disabled: boolean;
    @Input() isReadOnly: boolean = false;

    // Event
    @Input() escapeKeyReverts: boolean = false;
    @Input() restoreFocusOnError: boolean = false;

    _simulateNextInputControlOnEnter: boolean = true;

    // Icons
    @Input() icon: string;
    @Input() iconIsMaterial: boolean;
    @Input() rightIcon: string;
    @Input() rightIconIsMaterial: boolean;
    @Input() iconSize: string;
    @Input() isSvgIcon: boolean = false;
    @Input() isSvgAlign: boolean = false;

    // Label
    @Input() label: string;
    @Input() alwaysShowLabel: boolean = false;
    @Input() includeMagicLabel: boolean;

    // Size
    get divHeight(): string {
        if (this._divHeight !== undefined) {
            return this._divHeight;
        }
        return this.isCssMedium? "37px" : "45px";
    }
    @Input() set divHeight(height: string) {
        this._divHeight = height;
    }
    private _divHeight: string;

    // Styles/classes
    @Input() inheritBackground: boolean = false;
    @Input() cssBorderBottom: string;
    @Input() isCssMedium: boolean = false;
    @Input() isCssNoBorder: boolean = false;
    @Input() isFlatBorder: boolean = true;
    @Input() isCssTextInput: boolean = false;

    // Keep this in order to bump out class's
    @Input() backgroundColor: string;

    // Outputs
    @Output() focus = new EventEmitter();
    @Output() focusout = new EventEmitter();
    @Output() editingComplete = new EventEmitter<boolean>();
    @Output() rightIconClick = new EventEmitter<any>();
    @Output() initialized = new EventEmitter();

    get liveBorderBottom() {
        if (this.textInput.hasError)
            return "2px solid #E72B2D";
        else if (this.textInput.focused && !this.isReadOnly)
            return "2px solid #009AD9";
        else if (this.textInput.focused && this.isReadOnly)
            return "2px solid #C0D9D9";
        else if (!this.isCssNoBorder)
            return "1px solid #EAEAEF";

        return "none";
    }

    get liveBackgroundColor() {
        if (this.inheritBackground) {
            return "inherit";
        }
        else if (this.disabled) {
            return "#F9F9FB";
        }

        return "white";
    }

    get liveColor() {
        if (this.disabled)
            return "#9D9DA6";

        return "#363545";
    }

    constructor(private changeDetectionRef: ChangeDetectorRef) {
    }

    ngOnChanges(changes: SimpleChanges) {
        //console.log("TextInputComponent ngOnChanges:" + JSON.stringify(Object.keys(changes)));
    }

    ngAfterViewChecked() {
        this.setBackgroundColor();
        this.setBorderBottom();
        this.changeDetectionRef.detectChanges();
    }

    private _title = "";
    get title() { return this._title; }

    ngOnInit() {
    }

    ngAfterViewInit() {
        this.initialized.emit();
    }

    clickRightIcon() {
        if (!this.disabled)
            this.rightIconClick.emit(null);
    }

    editCompleted() {
        this.editingComplete.emit(this.textInput.hasChanges);
    }

    setReadOnlyOnFocusIEFix(newFocusState: boolean) {
        // For ellipsis input to work on Edge
        // https://github.com/OfficeDev/office-ui-fabric-react/issues/831
        const input = document.getElementById(this.id) as HTMLInputElement;
        input.readOnly = !newFocusState || this.isReadOnly;
    }

    autoFocus(initValue: boolean) {
        if (initValue) {
            this.textInput.setInitialValue("");
        }

        setTimeout(() => {
            const input = document.getElementById(this.id) as HTMLInputElement;
            if (input) {
                input.focus();
            }
        }, 250);
    }

    onFocus() {
        this.setReadOnlyOnFocusIEFix(true);
        this.textInput.focused = true;
        this.focus.emit(this);
        // this.input.nativeElement.focus();
    }

    onFocusOut() {
        //if (!this.textInput.tabDown)
        {
            this.validateBlurAndClearFocus();

            if (!this.textInput.hasError) {
                if (this.textInput.hasChanges) {
                    this.editCompleted();
                    if (this.escapeKeyReverts) {
                        this.textInput.commitChanges();
                    }
                    this.setReadOnlyOnFocusIEFix(false);
                }

                this.focusout.emit();
            } else {
                // on error, focus can be (optionally!) forced back to the input
                if (this.restoreFocusOnError) {
                    // Retain focus regardless tab down or not
                    // FF requires setTimeout for focus to work
                    setTimeout(() => {
                        const input = document.getElementById(this.id) as HTMLInputElement;
                        if (input)
                            input.focus();
                    }, 10);
                } else {
                    this.setReadOnlyOnFocusIEFix(false);
                }
            }
        }
    }

    onKeyDown(event: KeyboardEvent) {
        //if (event.keyCode <= Key.Delete)
        //    console.log(`ti(${this.id}).onKeyDown: ${event.keyCode}`);

        if (event.keyCode === Key.Tab) {
            this.textInput.tabDown = true;
            this.validateBlurAndClearFocus();

            if (this.textInput.hasError && this.restoreFocusOnError) {
                // force focus back, but must let Tab do its natural thing, then we set it back a 10th of second later
                event.preventDefault();
                event.stopPropagation();
                this.onFocus();
            }
            else {
                // if there is nowhere to tab to, do the editCompleted
                // DW 7/18/2019: Don't do this check since browser will tab to next (or nothing) anyway. Moreover, it'll cause problems like:
                // A cost center chip won't be created upon tabbing on input IF the CL has no items (hence inputs to tab to)
                /*let reverseDirection = event.shiftKey;
                let me = document.activeElement as HTMLInputElement;
                if (!this.getNextInputControl(me, reverseDirection)) */
                {
                    // this.editCompleted();

                    //if (this.escapeKeyReverts)
                    //    this.textInput.commitChanges();
                }
            }
        } else {
            this.textInput.tabDown = false;
        }
    }

    onKeyUp(event: KeyboardEvent) {
        //if (event.keyCode <= Key.Delete)
        //    console.log(`ti(${this.id}).onKeyUp: ${event.keyCode}`);

        if (event.keyCode === Key.Enter) {
            let me = document.activeElement as HTMLInputElement;
            this.validateBlurAndClearFocus();

            if (!this.textInput.hasError) {
                // Complete edit first
                this.editCompleted();
                // Then commit changes (can't revert after Enter)
                this.textInput.commitChanges();

                this.setReadOnlyOnFocusIEFix(false);
                this.focusout.emit();

                // Then check next control
                if (this._simulateNextInputControlOnEnter) {
                    this.simulateTabToNextInputControl(me);
                }
            } else {
                // Retain focus
                this.onFocus();
            }
        } else if (event.keyCode === Key.Escape) {
            if (this.escapeKeyReverts) {
                this.textInput.revertToOriginal();
            }
        } else if (event.keyCode !== Key.Tab) {
            // Validate input, but let event bubble
            // moved the validation to the value setter
            //this.textInput.validateKey();
        }
    }

    private simulateTabToNextInputControl(activeElement: HTMLInputElement): boolean {
        let next = this.getNextInputControl(activeElement);
        if (next)
            next.focus();

        return next != undefined;
    }

    // DW: This just gets next input, but ignores next tabindex, hence may skip combo LHS to input!
    private getNextInputControl(activeElement: HTMLInputElement, reverseDirection: boolean = false): HTMLInputElement | undefined {
        let nextInput: HTMLInputElement | undefined = undefined;

        try {
            const nodeList = document.querySelectorAll("input");
            const inputs = Array.prototype.slice.call(nodeList)
            const tabToInputs: HTMLInputElement[] = [];

            // copy the specific inputs we want to support tabbing to
            inputs.forEach(i => {
                if (i.type == 'text')
                    tabToInputs.push(i);
            });

            let index = -1;
            let activeIndex = tabToInputs.indexOf(activeElement);
            if (reverseDirection) {
                if (activeIndex == 0)
                    index = tabToInputs.length - 1;
                else
                    index = activeIndex - 1;
            }
            else {
                index = (activeIndex + 1) % tabToInputs.length;
            }

            if (index >= 0 && index < tabToInputs.length) {
                nextInput = tabToInputs[index];
            }
        } catch (ex) {
            // TODO: what to do?
            console.log("Exception in getNextInputControl");
        }

        return nextInput;
    }

    public validateBlurAndClearFocus(): boolean {
        // To avoid confusion, just validate but don't retain focus
        let valid = this.textInput.validateBlur();

        // Required for bottom border
        this.textInput.focused = false;

        return valid;
    }

    setBackgroundColor(): void {
        if (!this.backgroundColor || this.textInput.focused)
            this.backgroundColor = 'white';
    }

    setBorderBottom(): void {
        if (!(this.cssBorderBottom && !this.textInput.focused)) {
            this.cssBorderBottom = this.textInput.borderBottom;
        } else {
            //this.cssBorderBottom = 'white';
        }
    }

    get getBorderBottom(): string {
        //if (this.cssBorderBottom && !this.textInput.focused)
        //    return this.cssBorderBottom;
        ////else
        ////    return this.textInput.borderBottom;
        return this.cssBorderBottom;
    }

    get getBackgroundColor() {
        if (this.backgroundColor && !this.textInput.focused)
            return this.backgroundColor;
        else
            return 'white';
    }
}
