import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { FormValidTypes } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-contact-us-form',
  templateUrl: './contact-us-form.component.html',
  styleUrl: './contact-us-form.component.scss',
})
export class ContactUsFormComponent implements OnInit {
  contactUsForm: FormGroup;
  protected readonly FormValidTypes = FormValidTypes;

  get fullName(): FormControl {
    return this.contactUsForm.get('fullName') as FormControl;
  }

  get email(): FormControl {
    return this.contactUsForm.get('email') as FormControl;
  }

  get companyName(): FormControl {
    return this.contactUsForm.get('companyName') as FormControl;
  }

  get jobTitle(): FormControl {
    return this.contactUsForm.get('jobTitle') as FormControl;
  }

  get message(): FormControl {
    return this.contactUsForm.get('message') as FormControl;
  }

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.contactUsForm = this.formBuilder.group({
      fullName: ['', [Validators.required, Validators.maxLength(128)]],
      email: ['', [Validators.required, Validators.maxLength(256), Validators.email]],
      companyName: ['', Validators.maxLength(128)],
      jobTitle: ['', Validators.maxLength(128)],
      message: ['', [Validators.required, Validators.maxLength(1024)]],
    });
  }
}
