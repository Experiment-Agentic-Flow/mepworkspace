import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Subject } from "rxjs";
import { AddressRequest, AddressResponse, ProjectModel } from "@hcworkspace/shared/platform/projects/model";
import { CivicAddress, CivicAddressComponent } from "@hcworkspace/shared/user-interface/mep-civic-address";
import { takeUntil } from "rxjs/operators";
import { ProjectsFacade } from "@hcworkspace/shared/platform/projects/data-access";

@Component({
  selector: 'mep-edit-project-address-popup',
  templateUrl: './edit-project-address-popup.component.html',
  styleUrls: ['./edit-project-address-popup.component.scss'],
})
export class EditProjectAddressPopupComponent implements OnChanges {

  @Output() closePopup = new EventEmitter();
  @Input() popupVisible: boolean;
  @Input() addressResponse: AddressResponse;
  @ViewChild('projectAddress') civicAddressComponent: CivicAddressComponent;
  loadedAddress: CivicAddress;
  private readonly unsubscribe$ = new Subject<void>();
  readonly translationBaseSelector: string = 'procurementProjects.projectDetails.editProjectPopup';
  addressUuid: string;
  selectedProject: ProjectModel;
  projectAddressType: string[] = ['Project Address', 'Billing Address', 'Shipping Address'];
  addressTypeFormControl = new FormControl(this.projectAddressType[0], [Validators.required]);

  constructor(private projectsFacade: ProjectsFacade) {
  }

  get saveDisabled() {
    return false;
  }

  ngOnInit(): void {
    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.selectedProject = <any>project;
      this.addressUuid = project.address?.text;
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.addressResponse?.currentValue) {
      const address = changes.addressResponse.currentValue;
      this.loadedAddress = {
        address1: address.address,
        address2: address.addressLine2,
        city: address.city,
        stateProvince: address.state,
        postalCode: address.postalCode,
        country: address.country,
      };
    }
  }

  onSave() {
    this.updateAddress();
    this.onClose();
  }

  private updateAddress() {
    let civicAddressForm = this.civicAddressComponent.civicAddressForm;

    if (civicAddressForm.valid) {
      const addressRequest = this.getAddressFromForm(civicAddressForm);

      if (this.addressUuid) {
        this.projectsFacade.updateAddress(this.addressUuid, addressRequest);
      }
    }
  }

  private getAddressFromForm(civicAddressForm: FormGroup) {
    return {
      address: civicAddressForm.value.address1,
      addressLine2: civicAddressForm.value.address2,
      city: civicAddressForm.value.city,
      state: civicAddressForm.value.stateProvince,
      country: civicAddressForm.value.country,
      postalCode: civicAddressForm.value.postalCode,
    } as AddressRequest;
  }

  onClose() {
    this.closePopup.emit();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
