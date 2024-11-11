import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { FormValidTypes, GuestTerms, PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { GuestTermsService } from '../../../services/guest-terms/guest-terms.service';
import { PopupControlService } from '../../../services/popup/popup-control.service';
import { Vendorweb3dGuestTermsFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { switchMap } from 'rxjs';

@Component({
  selector: 'mep-guest-popup-form',
  templateUrl: './guest-popup-form.component.html',
  styleUrl: './guest-popup-form.component.scss',
})
export class GuestPopupFormComponent implements OnInit {
  guestForm: FormGroup;
  protected readonly offerTermsLink = 'https://www.trimble.com/en/legal/offering-terms';
  protected readonly FormValidTypes = FormValidTypes;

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

  constructor(
    private formBuilder: FormBuilder,
    private guestTermsFacade: Vendorweb3dGuestTermsFacade,
    private popupControlService: PopupControlService,
    private guestTermsService: GuestTermsService
  ) {}

  ngOnInit() {
    this.setupForm();
  }

  setupForm(): void {
    this.guestForm = this.formBuilder.group({
      fullName: ['', [Validators.required, Validators.maxLength(128)]],
      email: ['', [Validators.required, Validators.maxLength(256), Validators.email]],
      companyName: ['', Validators.maxLength(128)],
      termsAgreement: [false, Validators.requiredTrue],
    });
  }

  onSubmit() {
    const { fullName, email, companyName } = this.guestForm.value;
    this.guestTermsService
      .getUserIp()
      .pipe(
        switchMap((ipServiceResponse) => {
          const clientIP = ipServiceResponse.ip || null;
          const guestTerms: GuestTerms = { fullName, email, companyName, clientIP };
          return this.guestTermsService.setGuestTerms(guestTerms);
        })
      )
      .subscribe((response) => {
        if (response.status === 202) {
          this.popupControlService.switchPopup(false, PopupType.Guest);
          this.guestTermsFacade.setGuestTerms(true);
          this.guestTermsService.setTermsComplete(true);
        }
      });
  }
}
