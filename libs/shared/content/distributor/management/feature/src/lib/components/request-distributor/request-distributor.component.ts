import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { SharedMepEmailService } from '@hcworkspace/shared-platform-mep-email-data-access';
import { MepEmailModel } from '@hcworkspace/shared-platform-mep-email-model';
import { RequestDistributor } from '../../models/request-distributor';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { DISTRIBUTOR_MANAGEMENT_CONFIG, DistributorManagementConfig } from '../../tokens';

@Component({
  selector: 'mep-request-distributor',
  templateUrl: './request-distributor.component.html',
  styleUrls: ['./request-distributor.component.scss'],
  standalone: false
})
export class RequestDistributorComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();

  requestDistributor: RequestDistributor = new RequestDistributor();
  formGroup: FormGroup;
  companyName = '';
  showBusy = false;

  // Company details
  get companyNameControl() {
    return this.formGroup.get('companyName');
  }
  get branchControl() {
    return this.formGroup.get('branch');
  }
  get addressControl() {
    return this.formGroup.get('address');
  }
  get cityControl() {
    return this.formGroup.get('city');
  }
  get stateControl() {
    return this.formGroup.get('state');
  }
  get postalCodeControl() {
    return this.formGroup.get('postalCode');
  }
  get countryControl() {
    return this.formGroup.get('countrySelect');
  }

  // Supplier contact details
  get suppFirstNameControl() {
    return this.formGroup.get('suppFirstName');
  }
  get suppLastNameControl() {
    return this.formGroup.get('suppLastName');
  }
  get suppPhoneControl() {
    return this.formGroup.get('suppPhone');
  }
  get suppPhoneExtControl() {
    return this.formGroup.get('suppPhoneExt');
  }
  get suppEmailControl() {
    return this.formGroup.get('suppEmail');
  }

  // My contact details
  get myFirstNameControl() {
    return this.formGroup.get('myFirstName');
  }
  get myLastNameControl() {
    return this.formGroup.get('myLastName');
  }
  get myPhoneControl() {
    return this.formGroup.get('myPhone');
  }
  get myPhoneExtControl() {
    return this.formGroup.get('myPhoneExt');
  }
  get myEmailControl() {
    return this.formGroup.get('myEmail');
  }

  // Supplier account no. & message
  get suppAccNoControl() {
    return this.formGroup.get('suppAccNo');
  }
  get supplierMsgControl() {
    return this.formGroup.get('supplierMsg');
  }

  selectedCountry(e) {
    this.formGroup.patchValue({ countrySelect: e });
  }

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private toastService: ToastService,
    private router: Router,
    private mepEmailService: SharedMepEmailService,
    private customerApi: CustomerApi,
    @Inject(DISTRIBUTOR_MANAGEMENT_CONFIG) private config: DistributorManagementConfig,
  ) {
    this.formGroup = this.formBuilder.group({});

    this.customerApi.companyName$.pipe(takeUntil(this.unsubscribe$)).subscribe((companyName) => {
      this.companyName = companyName ?? '';
    });
  }

  ngOnInit() {
    this.initializeFormControls();
  }

  private initializeFormControls() {
    this.formGroup.addControl('companyName', new FormControl('', [Validators.required]));
    this.formGroup.addControl('branch', new FormControl());
    this.formGroup.addControl('address', new FormControl('', [Validators.required]));
    this.formGroup.addControl('city', new FormControl('', [Validators.required]));
    this.formGroup.addControl('state', new FormControl('', [Validators.required]));
    this.formGroup.addControl('postalCode', new FormControl('', [Validators.required]));
    this.formGroup.addControl('countrySelect', new FormControl('', [Validators.required]));

    this.formGroup.addControl('suppFirstName', new FormControl());
    this.formGroup.addControl('suppLastName', new FormControl());
    this.formGroup.addControl('suppPhone', new FormControl());
    this.formGroup.addControl('suppPhoneExt', new FormControl());
    this.formGroup.addControl('suppEmail', new FormControl());

    this.formGroup.addControl('myFirstName', new FormControl());
    this.formGroup.addControl('myLastName', new FormControl());
    this.formGroup.addControl('myPhone', new FormControl());
    this.formGroup.addControl('myPhoneExt', new FormControl());
    this.formGroup.addControl('myEmail', new FormControl());

    this.formGroup.addControl('suppAccNo', new FormControl());
    this.formGroup.addControl('supplierMsg', new FormControl());
  }

  onSubmitForm() {
    this.showBusy = true;
    this.LoadRequestDistributorFromControls();
    this.mepEmailService
      .sendEmail(this.buildEmailModel())
      .pipe(finalize(() => (this.showBusy = false)))
      .subscribe(
        (_) => {
          this.toastService.success(
            this.translocoService.translateObject('distributorManagement.addDistributors.recommendEmailSuccess')
          );
          this.router.navigate(['/mydistributors/add']);
        },
        (_) => {
          this.toastService.error(
            this.translocoService.translateObject('distributorManagement.addDistributors.recommendEmailFailure')
          );
        }
      );
  }

  private LoadRequestDistributorFromControls() {
    this.requestDistributor = {
      companyName: this.companyNameControl.value ?? '',
      branch: this.branchControl.value ?? '',
      address: this.addressControl.value ?? '',
      city: this.cityControl.value ?? '',
      state: this.stateControl.value ?? '',
      postalCode: this.postalCodeControl.value ?? '',
      countryCode: this.countryControl.value ?? '',

      supplierContactFirstName: this.suppFirstNameControl.value ?? '',
      supplierContactLastName: this.suppLastNameControl.value ?? '',
      supplierContactPhone: this.suppPhoneControl.value ?? '',
      supplierContactExt: this.suppPhoneExtControl.value ?? '',
      supplierContactEmail: this.suppEmailControl.value ?? '',

      myFirstName: this.myFirstNameControl.value ?? '',
      myLastName: this.myLastNameControl.value ?? '',
      myPhone: this.myPhoneControl.value ?? '',
      myExt: this.myPhoneExtControl.value ?? '',
      myEmail: this.myEmailControl.value ?? '',
    };
  }

  private buildEmailModel(): MepEmailModel {
    const myExt = this.requestDistributor.myExt ? ' ext ' + this.requestDistributor.myExt : '';
    const suppExt = this.requestDistributor.supplierContactExt
      ? ' ext ' + this.requestDistributor.supplierContactExt
      : '';
    const country = this.lookupCountryName(this.requestDistributor.countryCode);
    const body =
      '<b>Contractor Information:</b><br><br>' +
      `${this.requestDistributor.myFirstName} ${this.requestDistributor.myLastName}<br><br>` +
      `${this.companyName}<br><br>` +
      `${this.requestDistributor.myEmail}<br><br>` +
      `${this.requestDistributor.myPhone}${myExt}<br><br>` +
      `Supplier Account Number: ${this.suppAccNoControl.value ?? ''}<br><br>` +
      `Message to Supplier:<br>${this.supplierMsgControl.value ?? ''}<br><br><br>` +
      '<b>Supplier Information:</b><br><br>' +
      `${this.requestDistributor.companyName}<br><br>` +
      `${this.requestDistributor.branch}<br><br>` +
      `${this.requestDistributor.supplierContactFirstName} ${this.requestDistributor.supplierContactLastName}<br><br>` +
      `${this.requestDistributor.supplierContactPhone}${suppExt}<br><br>` +
      `${this.requestDistributor.supplierContactEmail}<br><br>` +
      `${this.requestDistributor.address}<br><br>` +
      `${this.requestDistributor.city}, ${this.requestDistributor.state} ${this.requestDistributor.postalCode}<br><br>` +
      `${country}`;

    return {
      subject: 'Supplier Xchange - NEW Request for non-participating Supplier',
      fromAddress: this.config.requestSupplierFromAddress,
      fromName: this.config.requestSupplierFromName,

      toAddress: this.config.requestSupplierToAddress,
      toName: this.config.requestSupplierToName,
      htmlBody: body,
    };
  }

  lookupCountryName(countryCode: string) {
    switch (countryCode) {
      case 'CA':
        return 'Canada';
      case 'US':
        return 'USA';
      case 'GB':
        return 'United Kingdom';
    }
    return '';
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
