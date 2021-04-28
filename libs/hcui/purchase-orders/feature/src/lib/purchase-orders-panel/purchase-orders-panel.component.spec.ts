import { using } from 'jasmine-test-cases';
import { PurchaseOrdersFacade } from '@hcworkspace/hcui/purchase-orders/data-access';
import { Contact, Site, PurchaseOrder } from '@hcworkspace/data-models/estimate-models';
import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ReactiveFormsModule } from '@angular/forms';

import { PurchaseOrdersPanelComponent } from './purchase-orders-panel.component';

describe('PurchaseOrdersPanelComponent', () => {
  let component: PurchaseOrdersPanelComponent;
  let fixture: ComponentFixture<PurchaseOrdersPanelComponent>;

  const contactMock: Contact = {
    id: '1',
    firstName: 'Alin',
    lastName: 'Mihai',
    email: 'alin.mihai@yahoo.com',
    phoneNumber: '88725493618',
    company: 'dev-rot',
    addressLine1: 'Test Address',
    addressLine2: '',
    city: 'City Test',
    stateProvince: '',
    postalCode: '8726',
    country: 'Country',
  };

  const siteMock: Site = {
    id: '123',
    name: '',
    addressLine1: 'testAddress1',
    addressLine2: 'testAddress2',
    city: 'testCity',
    stateProvince: 'testStateprovince',
    postalCode: 'testPostalCode',
    country: 'testCountry',
  };

  const testPurchaseOrder: PurchaseOrder = {
    id: '111',
    poNumber: '1234',
    status: 'draft',
    supplier: 'Supplier',
    description: 'Description of the Purchase Order',
    dateRequired: new Date('2021-01-25T06:28:18.000Z'),
    creationDate: new Date('2021-01-25T08:28:18.000Z'),
    internalNotes: 'Notes',
    externalNotes: 'External Notes',
    contact: contactMock,
    site: siteMock,
  };
  const purchaseOrders: PurchaseOrder[] = [
    {
      id: '111',
      poNumber: '1234',
      status: 'draft',
      supplier: 'Supplier',
      description: 'Description of the Purchase Order',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
      externalNotes: 'External Notes',
      contact: contactMock,
      site: siteMock,
    },
  ];

  @Component({ selector: 'mep-slider-panel', template: '' })
  class SliderPanelStub {
    @Input() canTrapFocus = true;
    @Input() isOpen = false;
    @Input() isFooterHidden = false;
    @Input() isHeaderHidden = false;
    @Input() showCloseBtn = true;
    @Input() panelWidth = 320;
  }

  @Component({ selector: 'hcworkspace-purchase-orders', template: '' })
  class PurchaseOrdersComponent {}

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PurchaseOrdersPanelComponent, PurchaseOrdersComponent, SliderPanelStub],
      imports: [TranslocoTestingModule, ReactiveFormsModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseOrdersPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(PurchaseOrdersPanelComponent);

    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should init form when component is created', () => {
    expect(component.purchaseOrderForm).not.toBeNull();
  });

  it('should emit an event which indicates closing of the purchase orders side panel', () => {
    spyOn(component.closePurchaseOrdersPanel, 'emit');

    component.onClosePanel();

    expect(component.closePurchaseOrdersPanel.emit).toHaveBeenCalledWith('close');
  });

  it('should change the current purchase order status', () => {
    const status = { type: 'confimed', name: 'Confirmed' };

    component.onStatusChanged(status);

    expect(component.currentStatus).toEqual(status);
  });

  describe('onSubmit', () => {
    it('should emit savePurchaseOrder event when Create button is pressed ', () => {
      spyOn(component.savePurchaseOrder, 'emit');
      const status = { type: 'confirmed', name: 'Confirmed' };
      component.currentStatus = status;
      component.selectedPurchaseOrder = testPurchaseOrder;
      fixture.detectChanges();

      component.onSubmit();

      expect(component.savePurchaseOrder.emit).toHaveBeenCalledTimes(1);
    });

    it('should close the slider when the form is submitted', () => {
      const status = { type: 'confirmed', name: 'Confirmed' };
      component.currentStatus = status;
      component.selectedPurchaseOrder = testPurchaseOrder;
      spyOn(component.closePurchaseOrdersPanel, 'emit');
      fixture.detectChanges();

      component.onSubmit();

      expect(component.closePurchaseOrdersPanel.emit).toHaveBeenCalledWith('close');
    });

    it('should set a new creation date if creating a new Purchase Order', () => {
      component.initForm();
      spyOn(component.savePurchaseOrder, 'emit').and.callThrough();
      spyOn(component.closePurchaseOrdersPanel, 'emit');
      const status = { type: 'confirmed', name: 'Confirmed' };
      component.currentStatus = status;
      const testPO: PurchaseOrder = {
        id: '',
        poNumber: '1234',
        status: 'confirmed',
        supplier: 'Supplier',
        description: 'Description of the Purchase Order',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: null,
        internalNotes: 'Notes',
        externalNotes: 'External Notes',
        contact: contactMock,
        site: siteMock,
      };
      component.selectedPurchaseOrder = testPO;
      component.savePurchaseOrder.subscribe((purchaseOrder: PurchaseOrder) => {
        expect(purchaseOrder.creationDate).not.toBeNull();
      });
      fixture.detectChanges();

      component.onSubmit();
    });
  });

  it('should format the date', () => {
    const expectedDate = '09/24/2020';
    const date = new Date(2020, 8, 24);
    fixture.detectChanges();

    const result = component.formatter(date);

    expect(result).toEqual(expectedDate);
  });

  it('should get the formated date', () => {
    component.initForm();
    component.selectedPurchaseOrder = testPurchaseOrder;
    const expectedDate = '01/25/2021';
    fixture.detectChanges();

    const result = component.formattedCreationDate;
    expect(result).toEqual(expectedDate);
  });

  using
    .cases(
      [
        {
          id: '111',
          poNumber: '1234',
          status: 'confirmed',
          supplier: 'Supplier',
          description: 'Description of the Purchase Order',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: null,
          internalNotes: 'Notes',
          externalNotes: '',
          contact: null,
          site: null,
        },
      ],
      [
        {
          id: '111',
          poNumber: '1234',
          status: 'confirmed',
          supplier: 'Supplier',
          description: 'Description of the Purchase Order',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: undefined,
          internalNotes: 'Notes',
          externalNotes: '',
          contact: null,
          site: null,
        },
      ],
      [
        {
          id: '111',
          poNumber: '1234',
          status: 'confirmed',
          supplier: 'Supplier',
          description: 'Description of the Purchase Order',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: '',
          internalNotes: 'Notes',
          externalNotes: '',
          contact: null,
          site: null,
        },
      ]
    )
    .it('should not format the date if it is invalid', (purchaseOrder) => {
      component.initForm();
      component.selectedPurchaseOrder = purchaseOrder;
      const expectedDate = '';
      fixture.detectChanges();

      const result = component.formattedCreationDate;
      expect(result).toEqual(expectedDate);
    });

  it('should get the selected Purchase Order', () => {
    component.isPanelOpen = true;
    component.selectedPurchaseOrder = testPurchaseOrder;
    fixture.detectChanges();

    const result = component.selectedPurchaseOrder;

    expect(result).toEqual(testPurchaseOrder);
  });

  it('should close panel', () => {
    spyOn(component.closePurchaseOrdersPanel, 'emit');
    fixture.detectChanges();

    component.onClosePanel();

    expect(component.closePurchaseOrdersPanel.emit).toHaveBeenCalled();
  });

  it('onDelete should emit delete', () => {
    spyOn(component.deletePurchaseOrder, 'emit');
    component.selectedPurchaseOrder = testPurchaseOrder;
    fixture.detectChanges();

    component.onDelete();

    expect(component.deletePurchaseOrder.emit).toHaveBeenCalled();
  });

  using
    .cases(
      [
        {
          id: '111',
          poNumber: '1234',
          status: 'confirmed',
          supplier: 'Supplier',
          description: 'Description of the Purchase Order',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: new Date('2021-01-25T06:28:18.000Z'),
          internalNotes: 'Notes',
          externalNotes: '',
          contact: null,
          site: null,
        },
        true,
      ],
      [
        {
          id: '',
          poNumber: '',
          status: '',
          supplier: '',
          description: '',
          dateRequired: '',
          creationDate: '',
          internalNotes: '',
          externalNotes: '',
          contact: null,
          site: null,
        },
        false,
      ]
    )
    .it('should change isEdit if creating or editing a purchase order', (purchaseOrder, expectedValue) => {
      const testStatuses: { type: string; name: any }[] = [
        { type: 'draft', name: 'Draft' },
        { type: 'confirmed', name: 'Confirmed' },
      ];
      component.statuses = testStatuses;
      component.selectedPurchaseOrder = purchaseOrder;
      fixture.detectChanges();

      component.onOpenPanel();

      expect(component.isEdit).toEqual(expectedValue);
    });

  using
    .cases(
      [
        {
          id: '',
          poNumber: '',
          status: '',
          supplier: '',
          description: '',
          dateRequired: '',
          creationDate: '',
          internalNotes: '',
          externalNotes: '',
          contact: null,
          site: null,
        },
        { type: 'draft', name: 'Draft' },
      ],
      [
        {
          id: '111',
          poNumber: '1234',
          status: 'confirmed',
          supplier: 'Supplier',
          description: 'Description of the Purchase Order',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: '',
          internalNotes: 'Notes',
          externalNotes: '',
          contact: null,
          site: null,
        },
        { type: 'confirmed', name: 'Confirmed' },
      ],
      [
        {
          id: '111',
          poNumber: '1234',
          status: 'draft',
          supplier: 'Supplier',
          description: 'Description of the Purchase Order',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: '',
          internalNotes: 'Notes',
          externalNotes: '',
          contact: null,
          site: null,
        },
        { type: 'draft', name: 'Draft' },
      ]
    )
    .it('should change current status if creating or editing a purchase order', (purchaseOrder, expectedValue) => {
      const testStatuses: { type: string; name: any }[] = [
        { type: 'draft', name: 'Draft' },
        { type: 'confirmed', name: 'Confirmed' },
      ];
      component.statuses = testStatuses;
      component.selectedPurchaseOrder = purchaseOrder;
      fixture.detectChanges();

      component.onOpenPanel();

      expect(component.currentStatus).toEqual(expectedValue);
    });

  it('should set form data when opening the panel', () => {
    const testStatuses: { type: string; name: any }[] = [
      { type: 'draft', name: 'Draft' },
      { type: 'confirmed', name: 'Confirmed' },
    ];
    component.statuses = testStatuses;
    component.initForm();
    component.selectedPurchaseOrder = testPurchaseOrder;
    fixture.detectChanges();

    component.onOpenPanel();

    expect(component.purchaseOrderForm.get('purchaseOrderNumber').value).toEqual('1234');
    expect(component.purchaseOrderForm.get('status').value).toEqual('draft');
    expect(component.purchaseOrderForm.get('description').value).toEqual('Description of the Purchase Order');
    expect(component.purchaseOrderForm.get('internalNotes').value).toEqual('Notes');
    expect(component.purchaseOrderForm.get('creationDate').value).toEqual(new Date('2021-01-25T08:28:18.000Z'));
    expect(component.purchaseOrderForm.get('contact').value).toEqual([contactMock]);
    expect(component.purchaseOrderForm.get('dateRequired').value).toEqual(new Date('2021-01-25T06:28:18.000Z'));
    expect(component.purchaseOrderForm.get('site').value).toEqual([siteMock]);
    expect(component.purchaseOrderForm.get('externalNotes').value).toEqual('External Notes');
  });

  it('getObjectFromArray should return the first element of the array provided', () => {
    const testArray = [contactMock];

    const result = component.getObjectFromArray(testArray);

    expect(result).toEqual(contactMock);
  });

  it('getObjectFromArray should return null when the array provided is empty', () => {
    const testArray = [];

    const result = component.getObjectFromArray(testArray);

    expect(result).toBeNull();
  });

  using
    .cases([null], [undefined])
    .it('getFormValue should return null when the value in the form is invalid', (description) => {
      component.initForm();
      const purchaseOrder = {
        id: '',
        description: description,
      };
      component.purchaseOrderForm.patchValue(purchaseOrder);

      const result = component.getFormValue('description');

      expect(result).toBeNull();
    });

  it('getFormValue should return the value in the form when there is a value filled', () => {
    component.initForm();
    const purchaseOrder = {
      id: '',
      description: 'test',
    };
    component.purchaseOrderForm.patchValue(purchaseOrder);

    const result = component.getFormValue('description');

    expect(result).toEqual('test');
  });

  it('getTrimmedFormValue should return the value in the form when there is a value filled', () => {
    component.initForm();
    const purchaseOrder = {
      id: '',
      description: 'test',
    };
    component.purchaseOrderForm.patchValue(purchaseOrder);
    const result = component.getTrimmedFormValue('description');

    expect(result).toEqual('test');
  });

  it('getTrimmedFormValue should trim the value in the form when it is valid', () => {
    component.initForm();
    const purchaseOrder = {
      id: '',
      description: '   test   ',
    };
    component.purchaseOrderForm.patchValue(purchaseOrder);
    const result = component.getTrimmedFormValue('description');

    expect(result).toEqual('test');
  });

  using
    .cases([null], [undefined])
    .it('getTrimmedFormValue should return empty string when the value is invalid', (value) => {
      component.initForm();
      const purchaseOrder = {
        id: '',
        description: value,
      };
      component.purchaseOrderForm.patchValue(purchaseOrder);
      const result = component.getTrimmedFormValue('description');

      expect(result).toEqual('');
    });

  using(undefined, null).it(
    'getSupplierFormattedName should return empty string when the contact is invalid',
    (contact) => {
      const result = component.getSupplierFormattedName(contact);

      expect(result).toEqual('');
    }
  );

  using
    .cases([''], [' '], null, undefined)
    .it(
      'getSupplierFormattedName should return the email when the contact firstName, lastName and company are empty',
      (incorectValue) => {
        const emptyContact = {
          id: '',
          firstName: incorectValue,
          lastName: incorectValue,
          email: 'test',
          phoneNumber: '',
          company: incorectValue,
          addressLine1: '',
          addressLine2: '',
          city: '',
          stateProvince: '',
          postalCode: '',
          country: '',
        };

        const result = component.getSupplierFormattedName(emptyContact);

        expect(result).toEqual('test');
      }
    );

  using
    .cases([''], [' '], null, undefined)
    .it('getSupplierFormattedName should return empty string when contact data is invalid', (incorectValue) => {
      const emptyContact = {
        id: '',
        firstName: incorectValue,
        lastName: incorectValue,
        email: incorectValue,
        phoneNumber: '',
        company: incorectValue,
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };

      const result = component.getSupplierFormattedName(emptyContact);

      expect(result).toEqual('');
    });

  it('getSupplierFormattedName should return the formated name when the contact has no company', () => {
    const emptyContact = {
      id: '',
      firstName: 'test',
      lastName: 'test',
      email: 'test',
      phoneNumber: '',
      company: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };

    const result = component.getSupplierFormattedName(emptyContact);

    expect(result).toEqual('test test');
  });

  it('getSupplierFormattedName should return the formated name and company name when the contact has a company', () => {
    const emptyContact = {
      id: '',
      firstName: 'test',
      lastName: 'test',
      email: 'test',
      phoneNumber: '',
      company: 'test',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };

    const result = component.getSupplierFormattedName(emptyContact);

    expect(result).toEqual('test test (test)');
  });

  it('getSupplierFormattedName should trim the formated name', () => {
    const emptyContact = {
      id: '',
      firstName: '   test',
      lastName: 'test   ',
      email: 'test',
      phoneNumber: '',
      company: '  test   ',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };

    const result = component.getSupplierFormattedName(emptyContact);

    expect(result).toEqual('test test (test)');
  });

  it('showInformationForSupplier should show the contact of the selected purchase order', () => {
    const contact: Contact = {
      id: '100',
      firstName: 'Jane',
      lastName: 'Jon',
      email: 'email@mail.com',
      phoneNumber: '123888',
      company: 'dev-rot',
      addressLine1: 'Address1',
      addressLine2: 'Address2',
      city: 'City Test',
      stateProvince: '',
      postalCode: '8726',
      country: 'FR',
    };
    component.selectedContact = contact;

    component.selectedPurchaseOrder = testPurchaseOrder;
    fixture.detectChanges();

    component.showInformationForSupplier();

    expect(component.selectedContact).toEqual(testPurchaseOrder.contact);
  });

  it('showInformationForSupplier should show the site of the selected purchase order', () => {

    const site: Site = {
      id: '123',
      name: 'Name',
      addressLine1: 'Address1',
      addressLine2: 'Address2',
      city: 'Paris',
      stateProvince: 'Province',
      postalCode: '1099',
      country: 'RO',
    };
    component.selectedSite = site;

    component.selectedPurchaseOrder = testPurchaseOrder;
    fixture.detectChanges();

    component.showInformationForSupplier();

    expect(component.selectedSite).toEqual(testPurchaseOrder.site);
  });
});
