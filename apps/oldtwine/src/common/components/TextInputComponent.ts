export { TextInputComponent } from "../../../../../libs/twine-libraries/src/lib/common/textinput/TextInputComponent";
/*
import { Component, EventEmitter, Input, Output, OnInit, ViewChild, OnChanges, SimpleChanges, SimpleChange, ChangeDetectorRef} from "@angular/core"
import { Key } from "wijmo/wijmo"
import { TextInputLogic } from "./TextInputLogic"
import { ErrorMessagesComponent } from "../../common/components/ErrorMessagesComponent";

@Component({
    selector: "text-input",
    templateUrl: "./TextInputComponent.html",
    styleUrls: [
        "./TextInputComponent.css"
    ]
})
export class TextInputComponent implements OnInit {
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
    @Input() restoreFocusOnError: boolean = true;

    // Icons
    @Input() icon: string;
    @Input() iconIsMaterial: boolean;
    @Input() rightIcon: string;
    @Input() rightIconIsMaterial: boolean;
    @Input() isSvgIcon: boolean = false;
    @Input() isSvgAlign: boolean = false;

    // Label
    @Input() label: string;
    @Input() alwaysShowLabel: boolean = false;
    @Input() includeMagicLabel: boolean;

    // Styles/classes
    @Input() inheritBackground: boolean = false;
    @Input() cssBorderBottom: string;
    @Input() isCssMedium: boolean = false;
    @Input() isCssNoBorder: boolean = false;
    @Input() isFlatBorder: boolean = false;
    @Input() isCssTextInput: boolean = false;
        
    // Keep this in order to bump out class's
    @Input() backgroundColor: string;

    // Outputs
    @Output() onFocusEvent = new EventEmitter();
    @Output() onFocusOutEvent = new EventEmitter();
    @Output() onEditingCompletedEvent = new EventEmitter();
    @Output() rightIconClick = new EventEmitter<any>();

    constructor(private changeDetectionRef: ChangeDetectorRef) {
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

    clickRightIcon() {
        this.rightIconClick.emit(null);
    }

    editCompleted(event) {
        if (this.onEditingCompletedEvent)
            this.onEditingCompletedEvent.emit();
    }

    setReadOnlyOnFocusIEFix(newFocusState: boolean) {
        // For ellipsis input to work on Edge
        // https://github.com/OfficeDev/office-ui-fabric-react/issues/831
        const input = document.getElementById(this.id) as HTMLInputElement;
        input.readOnly = ! newFocusState || this.isReadOnly;
    }

    onFocus(event) {
        this.setReadOnlyOnFocusIEFix(true);
        //console.log(`ti(${this.id}).onFocus`);
        this.textInput.focused = true;
         this.onFocusEvent.emit();
    }
    
    onFocusOut(event) {
        //console.log(`ti(${this.id}).onFocusOut.  State of tabDown is ${this.textInput.tabDown}`);
        //if (!this.textInput.tabDown)
        {
            this.inputBlur();
            if (!this.textInput.hasError) {
                this.editCompleted(event);
                if (this.escapeKeyReverts)
                    this.textInput.commitChanges();

                this.setReadOnlyOnFocusIEFix(false);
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
        this.onFocusOutEvent.emit();
    }

    onKeyDown(event: KeyboardEvent) {
        //if (event.keyCode <= Key.Delete)
        //    console.log(`ti(${this.id}).onKeyDown: ${event.keyCode}`);

        if (event.keyCode === Key.Tab) {
            let reverseDirection = event.shiftKey;
            let me = document.activeElement as HTMLInputElement;
            this.textInput.tabDown = true;
            this.inputBlur();

            if (this.textInput.hasError) {
                // force focus back, but must let Tab do its natural thing, then we set it back a 10th of second later
                if (this.restoreFocusOnError) {
                    setTimeout(() => me.focus(), 100);
                }
            }
            else {
                // if there is nowhere to tab to, do the editCompleted
                if (!this.getNextInputControl(me, reverseDirection)) {
                    this.editCompleted(event);

                    if (this.escapeKeyReverts)
                        this.textInput.commitChanges();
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
            this.inputBlur();

            if (!this.textInput.hasError) {
                let moved = this.simulateTabToNextInputControl(me);
                // if we did not actually move, then do the editCompleted
                if (!moved) {
                    this.editCompleted(event);
                    if (this.escapeKeyReverts)
                        this.textInput.commitChanges();
                }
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
        }

        return nextInput;
    }
    
    private inputBlur(): boolean {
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
            this.cssBorderBottom = 'white';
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
*/