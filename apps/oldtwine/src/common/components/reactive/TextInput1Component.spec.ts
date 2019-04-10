// import { async, ComponentFixture, TestBed } from "@angular/core/testing"
// import { MatIconModule, MatIconRegistry } from "@angular/material"
// import { FormControl, FormGroup, Validators, ValidatorFn, ValidationErrors, AbstractControl } from "@angular/forms"
// import { TextInput1Component, TextInput1Config } from "./TextInput1Component"
// import { companyConsts } from "../../../admin/AdminCompanyComponent"
// import { expand } from "rxjs/operators";

// describe(TextInput1Config.name, () => {
//     let subject: TextInput1Config;

//     it("should create", () => {
//         subject = new TextInput1Config("id", new FormGroup({ text: new FormControl() }), "text");

//         expect(subject).toBeDefined();
//         expect(subject.control).toBeDefined();
//         expect(subject.hasError).toBeFalsy();
//     });

//     it("should validate", () => {
//         subject = new TextInput1Config("id", new FormGroup({ text: new FormControl("") }), "text");
//         subject.blurValidator = uniqueNameValidator;

//         subject.control.setValue("abc");
//         subject.validateBlur();
//         expect(subject.error).toBeDefined();
//     });

//     it("should revert value", () => {
//         subject = new TextInput1Config("id", new FormGroup({ text: new FormControl("abc") }), "text");
//         subject.backupValue();

//         subject.control.setValue("xyz");
//         subject.revert();
//         expect(subject.control.value).toBe("abc");
//     });

//     function uniqueNameValidator(ctrl: AbstractControl): ValidationErrors | null {
//         if (ctrl.value === "abc") {
//             return ({ duplicateName: "This field must have unique name." } as ValidationErrors);
//         }
//         return null;
//     };
// });

// describe(TextInput1Component.name, () => {
//     let component: TextInput1Component;
//     let fixture: ComponentFixture<TextInput1Component>;

//     beforeEach(async(() => {
//     TestBed.configureTestingModule({
//         declarations: [TextInput1Component],
//         imports: [
//             MatIconModule
//         ]
//     })
//     .compileComponents();
//     }));

//     beforeEach(() => {
//         fixture = TestBed.createComponent(TextInput1Component);
//         component = fixture.componentInstance;
//         component.config = new TextInput1Config("id", new FormGroup({text: new FormControl()}), "text");
//         fixture.detectChanges();
//     });

//     it("should create", () => {
//         expect(component).toBeDefined();
//         expect(component.config).toBeDefined();
//     });
// });
