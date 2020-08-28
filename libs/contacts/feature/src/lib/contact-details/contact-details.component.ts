import { map } from 'rxjs/operators';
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
  isNewContact = false;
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

    this.contactsFacade.contacts$
      .pipe(
        takeWhile(() => this.alive),
        withLatestFrom(this.contactsFacade.loadedContactsStatus$),
        map(([allContacts, loaded]) => {
          //this.isNewContact = true;
          let composedContact: Contact = { id: '', firstName: '', lastName: '', email: '', company: '' };
          if(loaded) {
            const foundContact = allContacts.find(item => item.id === this.route.snapshot.queryParams.id);
            if(foundContact) {
              composedContact = foundContact;
            }

            if(foundContact){
              //this.isNewContact = false;
            }
          }

          this.contactId = composedContact.id;
          return this.formBuilder.group({
            firstName: composedContact.firstName,
            lastName: [composedContact.lastName, [Validators.required]],
            email: composedContact.email,
            company: composedContact.company
          });
        }))
      .subscribe((userForm) => {
        this.contactForm = userForm;
      });

    // this.contactForm.valueChanges.pipe(takeWhile(() => this.alive)).subscribe((selectedValues) => {
    //   this.isChanged = true;
    // });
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
