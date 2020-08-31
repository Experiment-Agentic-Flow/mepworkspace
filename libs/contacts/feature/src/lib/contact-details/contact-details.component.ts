import { combineLatest } from 'rxjs';
import { map, filter } from 'rxjs/operators';
import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { custom } from 'devextreme/ui/dialog';
import { FormGroup, Validators, FormBuilder, AbstractControl } from '@angular/forms';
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

  ngAfterViewInit(): void {
    const okButton = document.getElementById("okContactButton");
    const title = document.getElementById("contactsPageTitle");
    if(this.contactForm.get('id').value) {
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
            lastName: [composedContact.lastName, [this.whitespaceValidator]],
            email: composedContact.email,
            company: composedContact.company
          });
        }),
        takeWhile(() => this.alive))
      .subscribe((userForm) => {
        this.contactForm = userForm;
      });
  }

  onCancel() {
    if(this.isChanged === false) {
      this.router.navigate(['contacts']);
    } else {
      const result = custom({
        title: this.translocoService.translate('contacts.discardChanges'),
        message:  this.translocoService.translate('contacts.discardChangesWarningMessage'),
        buttons: [{
          text: this.translocoService.translate('contacts.cancel'),
          onClick: (e) => {
            return false;
          }
        }, {
          text: this.translocoService.translate('contacts.discard'),
          elementAttr: { class: 'modal-blue-button' },
          onClick: (e) => {
            return true;
          }
        }],
        showTitle: true
      }).show();

      result.then((dialogResult: any) => {
        if (dialogResult) {
          this.router.navigate(['contacts']);
        }
      });
    }
  }

  deleteContact() {
    const result = custom({
      title: this.translocoService.translate('contacts.deleteContact'),
      messageHtml: this.translocoService.translate('contacts.warningDelete'),
      buttons: [{
        text: this.translocoService.translate('contacts.cancel'),
        onClick: (e) => {
          return false;
        }
      }, {
        text: this.translocoService.translate('contacts.delete'),
        elementAttr: { class: 'modal-delete-button', id: 'okContactButton' },
        onClick: (e) => {
          return true;
        }
      }],
      showTitle: true
    }).show();

    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.contactsFacade.deleteContact(this.contactForm.get('id').value);
      }
    });
  }

  onSubmit() {
    this.isSubmitted = true;

    const contact: Contact = {
      id: this.contactForm.controls['id'].value.trim(),
      firstName: this.contactForm.controls['firstName'].value.trim(),
      lastName: this.contactForm.controls['lastName'].value.trim(),
      email: this.contactForm.controls['email'].value.trim(),
      company: this.contactForm.controls['company'].value.trim()
    };

    this.contactsFacade.createContact(contact);
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = (control && control.value && control.value.toString() || '').trim().length === 0;

    return isWhitespace ? { 'whitespace': true } : null;
  }

}
