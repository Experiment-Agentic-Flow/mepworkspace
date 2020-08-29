import { combineLatest } from 'rxjs';
import { map, filter, tap } from 'rxjs/operators';
import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile } from 'rxjs/operators';
import { ContactsFacade, Contact } from '@hcworkspace/contacts/data-access';

@Component({
  selector: 'mep-contact-details',
  templateUrl: './contact-details.component.html',
  styleUrls: ['./contact-details.component.scss']
})
export class ContactDetailsComponent implements OnInit, AfterViewInit, OnDestroy {
  contactForm: FormGroup;
  isChanged = false;
  alive = true;
  isSubmitted = false;
  contactId = ''; //TODO: I think that we can get rid of this one as we have the contactid on the form

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private translocoService: TranslocoService,
    private contactsFacade: ContactsFacade,
    private route: ActivatedRoute
  ) {}

  ngOnDestroy(): void {
    this.alive = false;
  }

  ngAfterViewInit(): void {
    const okButton = document.getElementById("okContactButton");
    const title = document.getElementById("contactsPageTitle");
    if(this.contactId) {
      okButton.textContent = this.translocoService.translate('contacts.save');
      title.textContent = this.translocoService.translate('contacts.editContact');
    } else {
      okButton.textContent = this.translocoService.translate('contacts.create');
      title.textContent = this.translocoService.translate('contacts.createNewContact');
    }

    this.contactForm.valueChanges.pipe(takeWhile(() => this.alive)).subscribe(() => {
      this.isChanged = true;
    });

  }

  ngOnInit() {
     combineLatest([this.contactsFacade.contacts$, this.contactsFacade.loadedContactsStatus$])
      .pipe(
        filter(([_, loaded]) => loaded),
        map(([allContacts, _]) => {
          let composedContact: Contact = { id: '', firstName: '', lastName: '', email: '', company: '' };
          const foundContact = allContacts.find(item => item.id === this.route.snapshot.queryParams.id);
          if(foundContact) {
            composedContact = foundContact;
          }

          return this.formBuilder.group({
            id: composedContact.id,
            firstName: composedContact.firstName,
            lastName: [composedContact.lastName, [Validators.required]],
            email: composedContact.email,
            company: composedContact.company
          });
        }),
        takeWhile(() => this.alive))
      .subscribe((userForm) => {
        this.contactForm = userForm;
        this.contactId = this.contactForm.get('id').value;
      });
  }

  onCancel() {
    if (
      this.isChanged === false ||
      (this.isChanged === true && confirm(this.translocoService.translate('contacts.discardChanges')))
    ) {
      this.router.navigate(['contacts']);
    }
  }

  onSubmit() {
    this.isSubmitted = true;

    const contact: Contact = {
      id: this.contactId,
      firstName: this.contactForm.controls['firstName'].value.trim(),
      lastName: this.contactForm.controls['lastName'].value.trim(),
      email: this.contactForm.controls['email'].value.trim(),
      company: this.contactForm.controls['company'].value.trim()
    };

    this.contactsFacade.createContact(contact);
  }
}
