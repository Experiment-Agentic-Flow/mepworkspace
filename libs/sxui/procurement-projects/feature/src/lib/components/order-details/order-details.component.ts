import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Contact } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { Observable } from 'rxjs/internal/Observable';
import { OrderDetailsModel } from '@hcworkspace/sxui/procurement-projects/model';

@Component({
  selector: 'mep-sxui-order-details',
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.scss'],
})
export class OrderDetailsComponent implements OnInit {
  contacts$: Observable<Contact[]> = of([<any>{ firstName: 'John', lastName: 'Doe', email: 'johndoe@yahooo.com' }]);
  orderStatuses: { key: string; translation: any }[];
  orderForm: FormGroup;
  orderDetailsModel: OrderDetailsModel;
  INTERNAL_NOTES_MAX_LENGTH = 500;

  public get internalNotesControl() {
    return this.orderForm?.get('internalNotes');
  }

  public get emailOrderToSupplierControl() {
    return this.orderForm?.get('emailOrderToSupplier');
  }

  constructor(private translocoService: TranslocoService, private formBuilder: FormBuilder) {}

  ngOnInit(): void {
    this.setupOrderStatuses();
    this.setupOrderForm();
  }

  onSelectedContactsChange(event) {
    const contactEmail = event.map((contact) => contact.email);
    this.orderDetailsModel.contactEmail = contactEmail;
    this.orderForm.get('contactEmail').setValue(contactEmail);
  }

  private setupOrderStatuses() {
    this.orderStatuses = [
      {
        key: 'draft',
        translation: this.translocoService.translateObject('procurementProjects.projectDetails.orders.orderStatuses.draft')
      },
      {
        key: 'submitted',
        translation: this.translocoService.translateObject('procurementProjects.projectDetails.orders.orderStatuses.submitted')
      },
      {
        key: 'ordered',
        translation: this.translocoService.translateObject('procurementProjects.projectDetails.orders.orderStatuses.ordered')
      },
      {
        key: 'declined',
        translation: this.translocoService.translateObject('procurementProjects.projectDetails.orders.orderStatuses.declined')
      }
    ];
  }

  private setupOrderForm() {
    this.orderDetailsModel = {
      orderStatus: this.orderStatuses.find((status) => status.key === 'draft').translation,
      projectName: 'Con-Way Blocks',
      bomName: 'CWB BOM 3',
      purchaseOrder: 'PO23235',
      supplier: 'Graybar',
      account: '304812341',
      emailOrderToSupplier: false,
      contactEmail: [],
      requiredDate: undefined,
      shippingAddress: '',
      billingAddress: '33206 Tanglewood Road, Jamestown, NY 14701',
      internalNotes: '',
    };

    this.orderForm = this.formBuilder.group({
      orderStatus: this.orderDetailsModel.orderStatus,
      emailOrderToSupplier: this.orderDetailsModel.emailOrderToSupplier,
      contactEmail: this.orderDetailsModel.contactEmail,
      requiredDate: [this.orderDetailsModel.requiredDate, Validators.required],
      shippingAddress: [this.orderDetailsModel.shippingAddress, Validators.required],
      internalNotes: this.orderDetailsModel.internalNotes,
    });
  }
}
