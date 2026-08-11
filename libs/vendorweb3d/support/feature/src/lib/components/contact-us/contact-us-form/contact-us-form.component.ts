import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { EMAIL_PATTERN, FormValidTypes } from '@hcworkspace/vendorweb3d/shared/model';
import { ContactUsService } from '../../../services/contact-us/contact-us.service';
import { ContactUs } from '@hcworkspace/vendorweb3d/support/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Location } from '@angular/common';
import { ChallengeService } from '@hcworkspace/vendorweb3d/shared/data-access';

@Component({
  selector: 'mep-contact-us-form',
  templateUrl: './contact-us-form.component.html',
  styleUrl: './contact-us-form.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ContactUsFormComponent implements OnInit {
  contactUsForm: FormGroup;
  protected readonly FormValidTypes = FormValidTypes;
  challengeUrl: string;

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

  get challenge(): FormControl {
    return this.contactUsForm.get('challenge') as FormControl;
  }

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly contactUsService: ContactUsService,
    private readonly toastService: MepToastService,
    private readonly location: Location,
    private readonly challengeService: ChallengeService
  ) {}

  ngOnInit() {
    this.challengeUrl = this.challengeService.getChallengeUrl();
    this.contactUsForm = this.formBuilder.group({
      fullName: ['', [Validators.required, Validators.maxLength(128)]],
      email: ['', [Validators.required, Validators.maxLength(256), Validators.pattern(EMAIL_PATTERN)]],
      companyName: ['', Validators.maxLength(128)],
      jobTitle: ['', Validators.maxLength(128)],
      message: ['', [Validators.required, Validators.maxLength(1024)]],
      challenge: [null],
    });
  }

  onAltchaComplete(event: CustomEvent): void {
    if (event?.detail?.state === 'verified') {
      this.contactUsForm.get('challenge').setValue(event.detail.payload);
    }
  }

  onSubmit(): void {
    const { fullName, email, companyName, challenge, jobTitle, message } = this.contactUsForm.value;
    const contactUs: ContactUs = { fullName, email, companyName, challenge, jobTitle, message };
    this.contactUsService.sendContactUs(contactUs).subscribe((response) => {
      if (response.status === 202) {
        this.toastService.success('Message has been sent successfully', null, 10000);
        this.location.back();
      }
    });
  }
}
