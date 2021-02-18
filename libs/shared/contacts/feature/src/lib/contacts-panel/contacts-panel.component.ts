// import { Address } from './../../../../../ui/src/lib/components/inputs/address/address.model';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { ContactsFacade, Contact } from '@hcworkspace/shared/contacts/data-access';
import { Address } from '@hcworkspace/shared/ui';

@Component({
  selector: 'mep-contacts-panel',
  templateUrl: './contacts-panel.component.html',
  styleUrls: ['./contacts-panel.component.scss'],
})
export class ContactsPanelComponent implements OnInit {
  @Input('isPanelOpen') public isPanelOpen = false;
  @Output() public closeContactsPanel = new EventEmitter<any>();

  // @ViewChild('address') addressComponent: any;

  contactForm: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private translocoService: TranslocoService,
    private route: ActivatedRoute
  ) {
    this.contactForm = this.formBuilder.group({
      id: [],
      firstName: [],
      lastName: [],
      email: [],
      company: [],
      address: [],
    });
  }

  ngOnInit(): void {
    let address: Address = {
      addressLine1: '',
      addressLine2: '',
      city: '',
      country: '',
      postalCode: '',
      stateProvince: '',
    };
    let contact: Contact = { id: '', firstName: '', lastName: '', email: '', company: '' };
    this.contactForm = this.formBuilder.group({
      id: contact.id,
      firstName: contact.firstName,
      lastName: contact.lastName,
      email: contact.email,
      company: contact.company,
      address: this.formBuilder.group(address),
    });
  }

  closePanel() {
    this.closeContactsPanel.emit('close');
  }
  onSubmit() {
    if (this.contactForm.invalid) {
      return;
    }
    const contact: Contact = {
      id: this.contactForm.get('id').value,
      firstName: this.contactForm.get('firstName').value.trim(),
      lastName: this.contactForm.get('lastName').value.trim(),
      email: this.contactForm.get('email').value.trim(),
      company: this.contactForm.get('company').value.trim(),
      address: {
        addressLine1: this.contactForm.get('address.addressLine1').value.trim(),
        addressLine2: this.contactForm.get('address.addressLine2').value.trim(),
        city: this.contactForm.get('address.city').value.trim(),
        stateProvince: this.contactForm.get('address.stateProvince').value.trim(),
        postalCode: this.contactForm.get('address.postalCode').value.trim(),
        country: this.contactForm.get('address.country').value.trim(),
      },
    };
    // this.sitesFacade.saveSite(site);
    // this.safeForDeactivate = true;
    // this.isSubmitted = true;
  }

  onCancel() {
    this.router.navigate(['contacts']);
  }
}
