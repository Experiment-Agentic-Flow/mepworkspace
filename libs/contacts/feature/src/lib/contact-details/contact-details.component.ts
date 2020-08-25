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
  id = '';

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
    let contact: Contact;
    this.contactsFacade.contacts$
      .pipe(
        takeWhile(() => this.alive),
        withLatestFrom(this.contactsFacade.loadedContactsStatus$)
      )
      .subscribe(([allContacts, loaded]) => {
        if (loaded) {
          contact = allContacts.find(item => item.id === this.route.snapshot.queryParams.id);
        }
      });

    if (!contact) {        
      this.isNewContact = true;      
      contact = { id: '', firstName: '', lastName: '', email: '', company: '' };
    }

    this.id = contact.id;
    this.contactForm = this.formBuilder.group({
      firstName: contact.firstName,
      lastName: [contact.lastName, [Validators.required]],
      email: contact.email,
      company: contact.company
    });

    this.contactForm.valueChanges.pipe(takeWhile(() => this.alive)).subscribe(selectedValue => {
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
      id: this.id,
      firstName: this.contactForm.controls['firstName'].value.trim(),
      lastName: this.contactForm.controls['lastName'].value.trim(),
      email: this.contactForm.controls['email'].value.trim(),
      company: this.contactForm.controls['company'].value.trim()
    };

    this.contactsFacade.createContact(contact);
  }
}
