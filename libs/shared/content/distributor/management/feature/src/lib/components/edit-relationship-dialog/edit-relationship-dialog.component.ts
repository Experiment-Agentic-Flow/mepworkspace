import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { DistributorManagementFacade } from "@hcworkspace/shared/content/distributor/management/data-access";
import { ErpVendorResponse, UpdateRelationshipRequest } from "@hcworkspace/shared/content/distributor/management/model";
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";
import { TranslocoService } from "@ngneat/transloco";
import { Observable, Subject, merge, of } from "rxjs";
import { take, takeUntil } from "rxjs/operators";
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { ContactSelectComponent } from "@hcworkspace/shared-platform-mep-contacts-ui";

@Component({
  selector: 'mep-edit-relationship-dialog',
  templateUrl: './edit-relationship-dialog.component.html',
  styleUrls: ['./edit-relationship-dialog.component.scss']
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
  ) { }

  ngOnInit(): void {
    this.createEditRelationshipForm();
    this.editRelationshipForm.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.isDisabled = this.oldErpVendor === this.erpVendorCodeControl.value;
    });
  }

  createEditRelationshipForm(): void {
    this.editRelationshipForm = this.formBuilder.group(
      {
        erpVendorCode: [],
        email: []
      });
  }

  onSelectedContactsChange(contacts) {
    const contactEmails = contacts.map((contact) => contact.email);

    this.contacts$.pipe(take(1)).subscribe((contacts) => {
      this.deletedContacts = contacts.filter((contact) => !contactEmails.includes(contact.email));
      this.newContacts = contactEmails.filter((email) => !this.emailControl.value.includes(email));
    });

    this.isDisabled = !this.contactSelectComponent?.validateSelectedContacts();
  }

  populateForm(selectedRelationship:any): void {
    this.oldErpVendor = selectedRelationship.erpVendorCode;
    this.contacts$ = selectedRelationship.contacts ? of(selectedRelationship.contacts
      .map((contact) => ({ id: contact.id, email: contact.email }))) : of([]);

    this.editRelationshipForm.patchValue(
      {
        erpVendorCode: selectedRelationship.erpVendorCode,
        email: selectedRelationship.contacts.map((x) => x.email)
      }
    );
  }

  onShowing() {
    this.distributorFacade.selectedRelationship$.pipe(take(1)).subscribe((selectedRelationship) => {
      this.populateForm(selectedRelationship);
    });
  }

  onUpdateEvent(): void {
    this.distributorFacade.selectedRelationship$.pipe(take(1)).subscribe((selectedRelationship) => {
      let operation: UpdateRelationshipRequest;

      if(this.oldErpVendor !== this.erpVendorCodeControl.value) {
        this.showSpinner = true;

        if(this.erpVendorCodeControl.value) {
          operation = {
            op: 'add',
            path: '/details/erpVendorCode',
            value: this.erpVendorCodeControl.value
          }
        } else {
          operation = {
            op: 'remove',
            path: '/details/erpVendorCode',
            value: null
          }
        }

        this.distributorFacade.updateRelationship(selectedRelationship.id, [operation]);
      }

      if(this.deletedContacts.length > 0) {
        this.showSpinner = true;

        this.deletedContacts.forEach((deletedContact) => {
          this.distributorFacade.deleteContact(deletedContact.id);
        });
      }

      if(this.newContacts.length > 0) {
        this.showSpinner = true;
        const distinctContacts = this.newContacts.filter((contact, index) => this.newContacts.indexOf(contact) === index);
        distinctContacts.forEach((newContact) => {
          this.distributorFacade.createContact({ relationshipId: selectedRelationship.id, email: newContact })
        });
      }
    });

    const success$ = merge(this.distributorFacade.isCreatedContactSuccess$, this.distributorFacade.isDeletedContactSuccess$, this.distributorFacade.isUpdatedRelationshipSuccess$);
    const failure$ = merge(this.distributorFacade.isCreatedContactFailure$, this.distributorFacade.isDeletedContactFailure$, this.distributorFacade.isUpdatedRelationshipFailure$);

    success$.pipe(take(1)).subscribe((_) => {
      this.showSpinner = false;
      this.closePopUp();
      this.editCompleted.emit();
      this.toastService.success(this.translocoService.translateObject('distributorManagement.updateRelationshipSuccess'));
    });

    failure$.pipe(take(1)).subscribe((_) => {
      this.showSpinner = false;
      this.toastService.error(this.translocoService.translateObject('distributorManagement.updateRelationshipFailure'));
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
    data.customItem = data.text ? { erpVendorCode: data.text } as ErpVendorResponse : null;
  }

  ngOnDestroy() {
    this.close.emit(false);
    this.unsubscribe$.next();
  }
}
