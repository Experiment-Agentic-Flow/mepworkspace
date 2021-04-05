import { combineLatest, Observable } from 'rxjs';
import { map, filter, tap } from 'rxjs/operators';
import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Input,
  Output,
  EventEmitter,
} from '@angular/core';
import { custom } from 'devextreme/ui/dialog';
import { FormGroup, FormBuilder, AbstractControl, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile } from 'rxjs/operators';
import { ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { Contact } from '@hcworkspace/data-models/contract-management-models';
import { CanComponentDeactivate } from '@hcworkspace/shared/ui';

@Component({
  selector: 'mep-contact-details',
  templateUrl: './contact-details.component.html',
  styleUrls: ['./contact-details.component.scss'],
})
export class ContactDetailsComponent implements OnInit, AfterViewInit, OnDestroy, CanComponentDeactivate {
  @Input() onTheFlyContactCreate: boolean;
  @Output() onTheFlyContactCreated = new EventEmitter<any>();
  @Output() onTheFlyContactCancelled = new EventEmitter<any>();
  @Output() onContactDetailsChanged = new EventEmitter<any>();

  contactForm: FormGroup;
  safeForDeactivate = true;
  alive = true;
  contactId = '';
  isBusy$: Observable<boolean>;
  isSubmitted: boolean;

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
      this.safeForDeactivate = false;
      this.onContactDetailsChanged.emit(true);
    });
  }

  ngOnInit() {
    combineLatest([this.contactsFacade.contacts$, this.contactsFacade.loadedContactsStatus$])
      .pipe(
        filter(([_, loaded]) => loaded),
        map(([allContacts, _]) => {
          let contact: Contact = {
            id: '',
            firstName: '',
            lastName: '',
            email: '',
            phoneNumber: '',
            company: '',
            addressLine1: '',
            addressLine2: '',
            city: '',
            stateProvince: '',
            postalCode: '',
            country: '',
          };
          const foundContact = allContacts.find((item) => item.id === this.route.snapshot.queryParams.id);
          if (foundContact) {
            contact = foundContact;
          }

          return this.formBuilder.group({
            id: contact.id,
            firstName: contact.firstName,
            lastName: [contact.lastName, [this.whitespaceValidator]],
            email: [contact.email, [Validators.email]],
            company: contact.company,
          });
        }),
        takeWhile(() => this.alive)
      )
      .subscribe((userForm) => {
        this.contactForm = userForm;
      });

    this.isBusy$ = this.contactsFacade.isBusy$;

    if (this.onTheFlyContactCreate) {
      this.contactsFacade.isBusy$
        .pipe(
          takeWhile(() => this.alive),
          filter((isBusy) => !isBusy && this.isSubmitted)
        )
        .subscribe(() => {
          this.onContactDetailsChanged.emit(false);
          this.onTheFlyContactCreated.emit();
        });
    }
  }

  onCancel() {
    if (this.onTheFlyContactCreate) {
      this.onTheFlyContactCancelled.emit();
    } else {
      this.router.navigate(['contacts']);
    }
  }

  deleteContact() {
    const result = custom({
      title: this.translocoService.translate('contacts.deleteContact'),
      messageHtml: this.translocoService.translate('contacts.warningDelete'),
      buttons: [
        {
          text: this.translocoService.translate('contacts.cancel'),
          onClick: (e) => {
            return false;
          },
        },
        {
          text: this.translocoService.translate('contacts.delete'),
          elementAttr: { class: 'modal-delete-button' },
          onClick: (e) => {
            return true;
          },
        },
      ],
      showTitle: true,
    }).show();

    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.safeForDeactivate = true;
        this.contactsFacade.deleteContact(this.contactForm.get('id').value);
      }
    });
  }

  canDeactivate(): Promise<boolean> | boolean {
    if (this.safeForDeactivate === true) {
      return true;
    } else {
      const result = custom({
        title: this.translocoService.translate('contacts.discardChanges'),
        messageHtml: this.translocoService.translate('contacts.discardChangesWarningMessage'),
        buttons: [
          {
            text: this.translocoService.translate('contacts.cancel'),
            onClick: (e) => {
              return false;
            },
          },
          {
            text: this.translocoService.translate('contacts.discard'),
            elementAttr: { class: 'modal-blue-button' },
            onClick: (e) => {
              return true;
            },
          },
        ],
        showTitle: true,
      }).show();

      return result.then((dialogResult: any) => {
        if (dialogResult) {
          return true;
        }
      });
    }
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
      phoneNumber: '',
      company: this.contactForm.controls['company'].value.trim(),
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    this.safeForDeactivate = true;
    this.isSubmitted = true;
    this.contactsFacade.saveContact(contact);
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;

    return isWhitespace ? { whitespace: true } : null;
  }
}
