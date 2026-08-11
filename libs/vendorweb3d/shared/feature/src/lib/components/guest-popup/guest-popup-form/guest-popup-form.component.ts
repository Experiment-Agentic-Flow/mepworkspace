import { Component, Inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { EMAIL_PATTERN, FormValidTypes, GuestTerms, PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { GuestTermsService } from '../../../services/guest-terms/guest-terms.service';
import { PopupControlService } from '../../../services/popup/popup-control.service';
import { Vendorweb3dGuestTermsFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';

@Component({
  selector: 'mep-guest-popup-form',
  templateUrl: './guest-popup-form.component.html',
  styleUrl: './guest-popup-form.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GuestPopupFormComponent implements OnInit {
  guestForm: FormGroup;
  protected readonly offerTermsLink = 'https://www.trimble.com/en/legal/offering-terms';
  protected readonly FormValidTypes = FormValidTypes;
  challengeUrl: string;

  get fullName(): FormControl {
    return this.guestForm.get('fullName') as FormControl;
  }

  get email(): FormControl {
    return this.guestForm.get('email') as FormControl;
  }

  get companyName(): FormControl {
    return this.guestForm.get('companyName') as FormControl;
  }

  get termsAgreement(): FormControl {
    return this.guestForm.get('termsAgreement') as FormControl;
  }

  get challenge(): FormControl {
    return this.guestForm.get('challenge') as FormControl;
  }

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly guestTermsFacade: Vendorweb3dGuestTermsFacade,
    private readonly popupControlService: PopupControlService,
    private readonly guestTermsService: GuestTermsService,
    @Inject(CONTENT_BASE_URI) private readonly baseUri: string
  ) {}

  ngOnInit() {
    this.setupForm();
    this.challengeUrl = this.baseUri + '/challenge';
  }

  onAltchaComplete(event: CustomEvent) {
    if (event?.detail?.state === 'verified') {
      this.guestForm.get('challenge').setValue(event.detail.payload);
    }
  }

  setupForm(): void {
    this.guestForm = this.formBuilder.group({
      fullName: ['', [Validators.required, Validators.maxLength(128)]],
      email: ['', [Validators.required, Validators.maxLength(256), Validators.pattern(EMAIL_PATTERN)]],
      companyName: ['', Validators.maxLength(128)],
      termsAgreement: [false, Validators.requiredTrue],
      challenge: [null],
    });
  }

  onSubmit() {
    const { fullName, email, companyName, challenge } = this.guestForm.value;
    const guestTerms: GuestTerms = { fullName, email, companyName, challenge };
    this.guestTermsService.setGuestTerms(guestTerms).subscribe((response) => {
      if (response.status === 202) {
        this.popupControlService.switchPopup(false, PopupType.Guest);
        this.guestTermsFacade.setGuestTerms(true);
        this.guestTermsService.setTermsComplete(true);
      }
    });
  }
}
