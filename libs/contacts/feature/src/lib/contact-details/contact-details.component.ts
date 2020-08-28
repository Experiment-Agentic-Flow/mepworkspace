import { combineLatest } from 'rxjs';
import { map, filter } from 'rxjs/operators';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile, withLatestFrom } from 'rxjs/operators';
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
  isNewContact = true;
  contactId = '';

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

  ngOnInit() {

     combineLatest([this.contactsFacade.contacts$, this.contactsFacade.loadedContactsStatus$])
      .pipe(
        filter(([_, loaded]) => loaded),
        map(([allContacts, loaded]) => {
          let composedContact: Contact = { id: '', firstName: '', lastName: '', email: '', company: '' };
          const foundContact = allContacts.find(item => item.id === this.route.snapshot.queryParams.id);
          if(foundContact) {
            this.isNewContact = false;
            composedContact = foundContact;
          }

          this.contactId = composedContact.id;
          return this.formBuilder.group({
            firstName: composedContact.firstName,
            lastName: [composedContact.lastName, [Validators.required]],
            email: composedContact.email,
            company: composedContact.company
          });
        }),
        takeWhile(() => this.alive))
      .subscribe((userForm) => {
        //interogate the userform using an id into the form
        //interogate the contact id and the isNewContact
        this.contactForm = userForm;
      });

    this.contactForm.valueChanges.pipe(takeWhile(() => this.alive)).subscribe((selectedValues) => {
      this.isChanged = true;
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
