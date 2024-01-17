import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { DistributorManagementFacade } from "@hcworkspace/shared/content/distributor/management/data-access";
import { ErpVendorResponse, UpdateRelationshipRequest } from "@hcworkspace/shared/content/distributor/management/model";
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";
import { TranslocoService } from "@ngneat/transloco";
import { Observable, Subject, of } from "rxjs";
import { take, takeUntil } from "rxjs/operators";
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';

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
  
  contacts$: Observable<Partial<Contact>[]> = of([]);

  private unsubscribe$ = new Subject<void>();
  editRelationshipForm: FormGroup;
  showSpinner = false;

  get erpVendorCodeControl() {
    return this.editRelationshipForm?.get('erpVendorCode');
  }

  get supplierNameControl() {
    return this.editRelationshipForm?.get('supplierName');
  }

  get addressControl() {
    return this.editRelationshipForm?.get('address');
  }

  get emailControl() {
    return this.editRelationshipForm?.get('email');
  }

  constructor(
    private distributorFacade: DistributorManagementFacade,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private formBuilder: FormBuilder
  ) { }

  ngOnInit(): void {
    this.createEditRelationshipForm();
  }

  onSelectedContactsChange(contacts) {
    this.contacts$ = of(contacts.map((contact) => ({id: contact.email, email: contact.email})))
    this.editRelationshipForm.patchValue({
      email: contacts.map(contact => contact.email)
    });
  }

  createEditRelationshipForm(): void {
    this.editRelationshipForm = this.formBuilder.group({ erpVendorCode: [], supplierName: '', address: '', email: [''] });
  }

  onUpdateEvent(): void {
    this.showSpinner = true;
    this.distributorFacade.selectedRelationshipId$.pipe(take(1)).subscribe((selectedRelationshipId) => {
      let operation: UpdateRelationshipRequest;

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

      this.distributorFacade.updateRelationship(selectedRelationshipId, [operation]);
    });

    this.distributorFacade.isUpdatedRelationshipSuccess$.pipe(take(1)).subscribe((_) => {
      this.showSpinner = false;
      this.closePopUp();
      this.editCompleted.emit();
      this.toastService.success(this.translocoService.translateObject('distributorManagement.updateRelationshipSuccess'));
    });

    this.distributorFacade.isUpdatedRelationshipFailure$.pipe(take(1)).subscribe((_) => {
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
