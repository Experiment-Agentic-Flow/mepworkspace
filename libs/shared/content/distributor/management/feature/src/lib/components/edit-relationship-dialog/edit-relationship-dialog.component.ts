import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { ErpVendorResponse, UpdateRelationshipRequest } from '@hcworkspace/shared/content/distributor/management/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Observable, Subject, merge, of } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { ContactSelectComponent } from '@hcworkspace/shared-platform-mep-contacts-ui';

@Component({
  selector: 'mep-edit-relationship-dialog',
  templateUrl: './edit-relationship-dialog.component.html',
  styleUrls: ['./edit-relationship-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditRelationshipComponent implements OnInit, OnDestroy {
  @Input() erpVendors: ErpVendorResponse[];
  @Input() isErpVendorVisible: boolean;
  @Input() displayEditDialog: boolean;
  @Output() close: EventEmitter<boolean> = new EventEmitter();
  @Output() editCompleted: EventEmitter<boolean> = new EventEmitter();
  @ViewChild(ContactSelectComponent) contactSelectComponent: ContactSelectComponent;

  contacts$: Observable<Partial<Contact>[]> = of([]);
  deletedContacts = [];
  newContacts = [];
  oldErpVendor = '';
  isDisabled = true;

  private unsubscribe$ = new Subject<void>();
  editRelationshipForm: FormGroup;
  showSpinner = false;

  get emailControl() {
    return this.editRelationshipForm?.get('email');
  }

  get erpVendorCodeControl() {
    return this.editRelationshipForm?.get('erpVendorCode');
  }

  constructor(
    private distributorFacade: DistributorManagementFacade,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    this.createEditRelationshipForm();
    this.erpVendorCodeControl.valueChanges.subscribe((_) => {
      this.isDisabled = this.oldErpVendor === this.erpVendorCodeControl.value;
    });
  }

  createEditRelationshipForm(): void {
    this.editRelationshipForm = this.formBuilder.group({
      erpVendorCode: [],
      email: [],
    });
  }

  onSelectedContactsChange(contacts) {
    const contactEmails = contacts.map((contact) => contact.email);

    this.contacts$.pipe(take(1)).subscribe((contacts) => {
      this.deletedContacts = contacts.filter((contact) => !contactEmails.includes(contact.email));
      this.newContacts = contactEmails.filter((email) => !this.emailControl.value.includes(email));
    });

    switch (true) {
      case this.newContacts.length > 0:
        this.isDisabled = !this.contactSelectComponent.validateSelectedContacts();
        break;

      case this.deletedContacts.length > 0:
        this.isDisabled = false;
        break;

      default:
        this.isDisabled = true;
        break;
    }
  }

  onShowing() {
    this.isDisabled = true;
    this.distributorFacade.selectedRelationship$.pipe(take(1)).subscribe((selectedRelationship) => {
      this.populateForm(selectedRelationship);
    });
  }

  populateForm(selectedRelationship: any): void {
    this.oldErpVendor = selectedRelationship.erpVendorCode;
    this.contacts$ = selectedRelationship.contacts
      ? of(selectedRelationship.contacts.map((contact) => ({ id: contact.id, email: contact.email })))
      : of([]);

    this.editRelationshipForm.patchValue({
      erpVendorCode: selectedRelationship.erpVendorCode,
      email: selectedRelationship.contacts.map((x) => x.email),
    });
  }

  onUpdateEvent(): void {
    this.distributorFacade.selectedRelationship$.pipe(take(1)).subscribe((selectedRelationship) => {
      let operation: UpdateRelationshipRequest;

      this.showSpinner = true;

      if (this.oldErpVendor !== this.erpVendorCodeControl.value) {
        if (this.erpVendorCodeControl.value) {
          operation = {
            op: 'add',
            path: '/details/erpVendorCode',
            value: this.erpVendorCodeControl.value,
          };
        } else {
          operation = {
            op: 'remove',
            path: '/details/erpVendorCode',
            value: null,
          };
        }

        this.distributorFacade.updateRelationship(selectedRelationship.id, [operation]);
      }

      this.manageContacts(selectedRelationship);
    });
  }

  manageContacts(selectedRelationship) {
    let deleteCompleted$ = new Subject<boolean>();
    let createCompleted$ = new Subject<boolean>();
    let updateCompleted$ = new Subject<boolean>();
    let distinctContacts = [];

    this.distributorFacade.isUpdatedRelationshipSuccess$.pipe(take(1)).subscribe((_) => {
      updateCompleted$.next(true);
    });

    this.distributorFacade.isUpdatedRelationshipFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.handleError();
    });

    if (this.deletedContacts.length > 0) {
      this.deletedContacts.forEach((deletedContact) => {
        this.distributorFacade.deleteContact(deletedContact.id);
      });

      this.distributorFacade.isDeletedContactSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
        this.deletedContacts.shift();

        if (this.deletedContacts.length === 0) {
          deleteCompleted$.next(true);
        }
      });

      this.distributorFacade.isDeletedContactFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
        this.handleError();
      });
    }

    if (this.newContacts.length > 0) {
      distinctContacts = this.newContacts.filter((contact, index) => this.newContacts.indexOf(contact) === index);

      distinctContacts.forEach((newContact) => {
        this.distributorFacade.createContact({ relationshipId: selectedRelationship.id, email: newContact });
      });

      this.distributorFacade.isCreatedContactSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
        distinctContacts.shift();

        if (distinctContacts.length === 0) {
          createCompleted$.next(true);
        }
      });

      this.distributorFacade.isCreatedContactFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
        this.handleError();
      });
    }

    merge(createCompleted$, deleteCompleted$, updateCompleted$).subscribe((_) => {
      if (this.deletedContacts.length === 0 && distinctContacts.length === 0) {
        this.handleUpdateCompletion();
        this.unsubscribe$.next();
        this.deletedContacts = [];
        this.newContacts = [];
      }
    });
  }

  closePopUp() {
    this.close.emit();
    this.clearForm();
  }

  clearForm() {
    this.editRelationshipForm?.reset();
  }

  addCustomItem(data: any) {
    data.customItem = data.text ? ({ erpVendorCode: data.text } as ErpVendorResponse) : null;
  }

  ngOnDestroy() {
    this.close.emit(false);
    this.unsubscribe$.next();
  }

  private handleUpdateCompletion(): void {
    this.showSpinner = false;
    this.closePopUp();
    this.editCompleted.emit();
    this.toastService.success(this.translocoService.translateObject('distributorManagement.updateRelationshipSuccess'));
  }

  private handleError(): void {
    this.showSpinner = false;
    this.toastService.error(this.translocoService.translateObject('distributorManagement.updateRelationshipFailure'));
  }
}
