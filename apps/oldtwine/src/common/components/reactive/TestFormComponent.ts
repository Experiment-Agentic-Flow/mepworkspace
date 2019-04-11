// Experiment
import { Component } from "@angular/core"
import { FormControl, FormGroup, FormBuilder, Validators, ValidationErrors, ValidatorFn, AbstractControl } from "@angular/forms"
import { TextInput1Config } from "./TextInput1Component"

// Reactive form
@Component({
    selector: 'test-form',
    templateUrl: './TestFormComponent.html',
    styleUrls: [
        './TextInput1Component.css',
        './TestFormComponent.css'
    ]
})
export class TestFormComponent {
    myGroup: FormGroup;
    configs: TextInput1Config[] = [];
    debugging = false;

    constructor(private fb: FormBuilder) {
        this.myGroup = this.fb.group({
            // TODO: Other validators
            text: ['xyz'],
            // Not good enough: Accept a@b
            email: ['', Validators.email],
            number: ['']
        });

        ["text", "email", "number"].forEach((name, index) => {
            this.configs[index] = new TextInput1Config(name, this.myGroup, name);
            this.configs[index].debugging = this.debugging;
        });

        this.configs[0].escapeKeyReverts = true;
        this.configs[0].restoreFocusOnError = true;
        this.configs[0].blurValidator = this.uniqueNameValidator;
    }

    onSubmit() {
        console.log("TODO: Use EventEmitter with form value of myGroup");
    }

    onFocusEvent(id: string) {
        //console.log("onFocusEvent", id);
    }

    onFocusOutEvent(id: string) {
        //console.log("onFocusOutEvent", id);
    }

    editCompleted(id: string) {
        console.log("editCompleted", id);
    }

    private uniqueNameValidator: ValidatorFn = (ctrl: AbstractControl) => {
        // TODO: Actual impl. for unique name
        // TODO: Validators.pattern for Regex names
        if (ctrl.value === "abc") {
            // Mainly set error code, may leave message to error-messages
            return ({ duplicateName: "This field must have unique name." } as ValidationErrors);
        }
        return null;
    };
}
