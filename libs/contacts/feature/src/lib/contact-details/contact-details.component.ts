import { combineLatest, Observable } from 'rxjs';
import { map, filter } from 'rxjs/operators';
import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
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
  contactId = '';
  isBusy$: Observable<boolean>;

  @ViewChild('okContactButton', { static: false }) okContactButton: ElementRef;
  @ViewChild('contactsPageTitle', { static: false }) contactsPageTitle: ElementRef;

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
    if (this.contactForm.get('id').value) {
      this.okContactButton.nativeElement.textContent = this.translocoService.translate('contacts.save');
      this.contactsPageTitle.nativeElement.textContent = this.translocoService.translate('contacts.editContact');
    } else {
      this.okContactButton.nativeElement.textContent = this.translocoService.translate('contacts.create');
      this.contactsPageTitle.nativeElement.textContent = this.translocoService.translate('contacts.createNewContact');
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
          let contact: Contact = { id: '', firstName: '', lastName: '', email: '', company: '' };
          const foundContact = allContacts.find(item => item.id === this.route.snapshot.queryParams.id);
          if (foundContact) {
            contact = foundContact;
          }

          return this.formBuilder.group({
            id: contact.id,
            firstName: contact.firstName,
            lastName: [contact.lastName, [this.whitespaceValidator]],
            email: contact.email,
            company: contact.company
          });
        }),
        takeWhile(() => this.alive)
      )
      .subscribe(userForm => {
        this.contactForm = userForm;
      });

    this.isBusy$ = this.contactsFacade.isBusy$;
  }

  onCancel() {
    if (this.isChanged === false) {
      this.router.navigate(['contacts']);
    } else {
      const result = custom({
        title: this.translocoService.translate('contacts.discardChanges'),
        message: this.translocoService.translate('contacts.discardChangesWarningMessage'),
        buttons: [
          {
            text: this.translocoService.translate('contacts.cancel'),
            onClick: e => {
              return false;
            }
          },
          {
            text: this.translocoService.translate('contacts.discard'),
            elementAttr: { class: 'modal-blue-button' },
            onClick: e => {
              return true;
            }
          }
        ],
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
      buttons: [
        {
          text: this.translocoService.translate('contacts.cancel'),
          onClick: e => {
            return false;
          }
        },
        {
          text: this.translocoService.translate('contacts.delete'),
          elementAttr: { class: 'modal-delete-button' },
          onClick: e => {
            return true;
          }
        }
      ],
      showTitle: true
    }).show();

    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.contactsFacade.deleteContact(this.contactForm.get('id').value);
      }
    });
  }

  onSubmit() {
    if (this.contactForm.invalid) {
      return;
    }
    const contact: Contact = {
      id: this.contactForm.controls['id'].value.trim(),
      firstName: this.contactForm.controls['firstName'].value.trim(),
      lastName: this.contactForm.controls['lastName'].value.trim(),
      email: this.contactForm.controls['email'].value.trim(),
      company: this.contactForm.controls['company'].value.trim()
    };

    this.contactsFacade.saveContact(contact);
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;

    return isWhitespace ? { whitespace: true } : null;
  }
}
