import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { Countries, ProvincesOfCA, StatesOfUS } from "@hcworkspace/shared/legacy/utils-common";
import { CivicAddress } from "@hcworkspace/sxui/orders/model";

@Component({
  selector: 'mep-sxui-order-delivery-details',
  templateUrl: './order-delivery-details.component.html',
  styleUrls: ['./order-delivery-details.component.scss']
})
export class OrderDeliveryDetailsComponent implements OnChanges {

  @Input() sameAddressIsCheck: EventEmitter<boolean>;
  @Input() billing: CivicAddress;
  @Input() delivery: CivicAddress;

  orderDeliveryForm: FormGroup;
  isShippingForm = false;
  tooltipText: string;
  states: string[];
  countries: string[];

  get countryControl() {
    return this.orderDeliveryForm?.get('country');
  }

  get addressLine1Control() {
    return this.orderDeliveryForm?.get('addressLine1');
  }

  get addressLine2Control() {
    return this.orderDeliveryForm?.get('addressLine2');
  }

  get cityControl() {
    return this.orderDeliveryForm?.get('city');
  }

  get stateControl() {
    return this.orderDeliveryForm?.get('state');
  }

  get postalCodeControl() {
    return this.orderDeliveryForm?.get('postalCode');
  }

  constructor(private formBuilder: FormBuilder, private cdr: ChangeDetectorRef) { }

  ngOnChanges(): void {
    this.setuporderDeliveryForm();
    this.loadInformations();
    this.setupFormStatus();
  }

  ngAfterViewChecked(){
    this.cdr.detectChanges();
 }

  public updateTextOfTooltip(event: any) {
    const selectedItem = event.selectedItem;

    this.tooltipText = selectedItem ? selectedItem : "";
  }

  private setuporderDeliveryForm() {
    this.orderDeliveryForm = this.formBuilder.group({
      country: null,
      addressLine1: null,
      addressLine2: null,
      city: null,
      state: null,
      postalCode: null
    });

    this.countries = Countries.map(x => x.name);

    this.countryControl.valueChanges.subscribe(val => {
      this.states = val === this.countries[0] ? ProvincesOfCA.map(x => x.name) : StatesOfUS.map(x => x.name);
    });
  }

  private setupFormStatus() {
    if(this.sameAddressIsCheck) {
      this.isShippingForm = true;

      this.sameAddressIsCheck.subscribe((event) => {
        if(event === true) {
          this.orderDeliveryForm.disable();
          this.orderDeliveryForm.reset();
        } else {
          this.orderDeliveryForm.enable();
        }
      });
    }
  }

  private loadInformations() {
    if(this.billing) {
      this.orderDeliveryForm.patchValue({
        country: this.billing?.country,
        addressLine1: this.billing?.address1,
        addressLine2: this.billing?.address2,
        city: this.billing?.city,
        state: this.billing?.stateProvince,
        postalCode: this.billing?.postalCode
      });
    } else {
      this.orderDeliveryForm.patchValue({
        country: this.delivery?.country,
        addressLine1: this.delivery?.address1,
        addressLine2: this.delivery?.address2,
        city: this.delivery?.city,
        state: this.delivery?.stateProvince,
        postalCode: this.delivery?.postalCode
      });
    }
  }
}
