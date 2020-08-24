import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile } from 'rxjs/operators';
import { ContactsFacade, Contact } from '@hcworkspace/contacts/data-access';

@Component({
  selector: 'mep-contact-details',
  templateUrl: './contact-details.component.html',
  styleUrls: ['./contact-details.component.scss']
})
export class ContactDetailsComponent implements OnInit, OnDestroy {
  contactForm: FormGroup;
  isChanged = false;
  alive = true;
  isSubmitted = false;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private translocoService: TranslocoService,
    private contactsFacade: ContactsFacade) { }

  ngOnDestroy(): void {
    this.alive = false;
  }

  ngOnInit() {
    this.contactForm = this.formBuilder.group({
      firstName: '',
      lastName: ['', [Validators.required]],
      email: '',
      company: ''
    });

    this.contactForm.valueChanges.pipe(takeWhile(() => this.alive)).subscribe(selectedValue => {
      this.isChanged = true;
    })
  }

  onCancel() {
    if ((this.isChanged === false) ||
      (this.isChanged === true && confirm(this.translocoService.translate('contacts.discardChanges')))) {
      this.router.navigate(['contacts']);
    }
  }

  onDelete() {
    console.log("Delete");
  }

  onSubmit() {
    this.isSubmitted = true;

    const contact: Contact = {
      id: '',
      firstName: this.contactForm.controls['firstName'].value.trim(),
      lastName: this.contactForm.controls['lastName'].value.trim(),
      email: this.contactForm.controls['email'].value.trim(),
      company: this.contactForm.controls['company'].value.trim(),
    }

    this.contactsFacade.createContact(contact);
  }
}
