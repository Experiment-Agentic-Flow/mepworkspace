// Experiment
import { Component, Input, Output, EventEmitter, ContentChild } from '@angular/core'
import { FormControl, FormGroup, ValidatorFn, ValidationErrors } from '@angular/forms'
import { Key } from "@grapecity/wijmo"
import { InputRefDirective } from './InputRefDirective'

// Reactive input for text/number using content projection
// Alternatively, see https://developer.mozilla.org/en-US/docs/Learn/HTML/Forms/Form_validation
@Component({
    selector: 'text-input1',
    templateUrl: './TextInput1Component.html',
    styleUrls: ['./TextInput1Component.css']
})
export class TextInput1Component {
    @ContentChild(InputRefDirective, /* TODO: add static flag */ {static:false})
    inputRef: InputRefDirective;

    @Input() config: TextInput1Config;
    // Icons
    @Input() icon: string;
    @Input() iconIsMaterial: boolean;
    @Input() rightIcon: string;
    @Input() rightIconIsMaterial: boolean;
    // In some cases, showing right icon is conditional like search-person's
    @Input() showRightIcon = true;

    // Classes/styles
    // May use bs-dropdown approach to set height, or use global CSS like theming
    @Input() classes = "text-input-div text-input-div-flat-border";
    @Input() iconClass = "icon-size";
    // Keep this in order to bump out that of class
    @Input() backgroundColor: string;

    @Output() onFocusEvent = new EventEmitter<string>();
    @Output() onFocusOutEvent = new EventEmitter<string>();
    @Output() onEditingCompletedEvent = new EventEmitter<string>();
    @Output() onRightIconClickedEvent = new EventEmitter<string>();

    ngOnInit() {
        if (this.config && this.config.escapeKeyReverts)
            this.config.backupValue();

        if (this.inputRef)
            this.inputRef.focused.subscribe(() => this.onFocusEvent.emit(this.config.id));
    }

    clickRightIcon() {
        this.onRightIconClickedEvent.emit(this.config.id);
    }

    onFocusOut(event: MouseEvent) {
        // TODO: Make sure it's from input if content has others
        this.inputBlur();
        this.onFocusOutEvent.emit(this.config.id);
    }

    onKeyDown(event: KeyboardEvent) {
        switch (event.keyCode) {
            case Key.Enter:
                if (this.config.validateBlur() === null) {
                    this.commitChange();

                    // Stop pre-mature submit when form is valid
                    event.preventDefault();
                }
                break;
            case Key.Escape:
                if (this.config.escapeKeyReverts)
                    this.config.revert();
                break;
        }
    }

    get borderBottom() {
        if (this.config.hasError)
            return "3px solid #E72B2D";
        return (this.inputRef && this.inputRef.focus) ? "3px solid #009AD9" : "3px solid white";
    }

    private commitChange() {
        if (this.config.control.dirty)
            this.onEditingCompletedEvent.emit(this.config.id);

        if (this.config.escapeKeyReverts)
            this.config.backupValue();
    }

    private inputBlur() {
        if (this.config.hasError || this.config.validateBlur()) {
            if (this.config.restoreFocusOnError)
                this.restoreFocus();
            return;
        }
        this.commitChange();
    }

    private restoreFocus() {
        // Restore focus regardless tab down or not
        // FF requires setTimeout for focus to work
        setTimeout(() => {
            const input = document.getElementById(this.config.id) as HTMLInputElement;
            if (input)
                input.focus();
        }, 10);
    }
}

export class TextInput1Config {
    blurValidator: ValidatorFn;
    escapeKeyReverts = false;
    restoreFocusOnError = true;
    debugging = false;

    constructor(
        // Input id; all required
        public readonly id: string,
        public readonly form: FormGroup,
        public readonly ctrlName: string) {

        this._control = this.form.controls[this.ctrlName] as FormControl;
    }

    get control() { return this._control; }
    get hasError() { return this._control.errors && this._control.dirty; }

    get error() {
        if (this._control.errors) {
            // TODO: Rest of Validators?
            // May use our error-message
            for (let e in this._control.errors) {
                if (e === "required")
                    return "This field is required.";
                else if (e === "email")
                    return "TODO: Message for invalid email";
                else if (e === "minlength")
                    return `This field must be at least ${this._control.errors.minlength.requiredLength} characters long.`;
                // Not needed since maxlength can't input longer
                else if (e === "maxlength")
                    return `This field must be no more than ${this._control.errors.minlength.requiredLength} characters long.`;
                else
                    return this._control.errors[e];
            }
        }
    }

    validateBlur(): ValidationErrors | null {
        if (this.blurValidator) {
            let errors = this.blurValidator(this.control);
            this.control.setErrors(errors);
            return errors;
        }
        return null;
    }

    backupValue() {
        this.oldValue = this.control.value;
    }

    revert() {
        this.control.setValue(this.oldValue);
    }

    debug() {
        return `s=${this.control.status}, p=${this.control.pristine}, d=${this.control.dirty}, t=${this.control.touched}, e=${this.control.errors !== null}`;
    }

    private _control: FormControl;
    private oldValue: any;
}
