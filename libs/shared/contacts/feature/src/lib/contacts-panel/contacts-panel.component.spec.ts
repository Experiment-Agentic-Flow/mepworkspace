import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { ContactsPanelComponent } from './contacts-panel.component';

describe('ContactsPanelComponent', () => {
  let component: ContactsPanelComponent;
  let fixture: ComponentFixture<ContactsPanelComponent>;

  @Component({ selector: 'mep-slider-panel', template: '' })
  class SliderPanelStub {
    @Input() canTrapFocus = true;
    @Input() isOpen = false;
    @Input() isFooterHidden = false;
    @Input() isHeaderHidden = false;
    @Input() showCloseBtn = true;
    @Input() panelWidth = 320;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContactsPanelComponent, SliderPanelStub],
      imports: [TranslocoTestingModule, ReactiveFormsModule, RouterTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.contactForm).not.toBeNull();
  });

  it('should emit an event which indicates closing of the contacts side panel', () => {
    spyOn(component.closeContactsPanel, 'emit');

    component.closePanel();

    expect(component.closeContactsPanel.emit).toHaveBeenCalledWith('close');
  });

  describe('onSubmit', () => {
    // it('should emit savePurchaseOrder event when Create button is pressed ', () => {
    //   spyOn(component.savePurchaseOrder, 'emit');
    //   const status = { type: 'confirmed', name: 'Confirmed' };
    //   component.currentStatus = status;
    //   component.selectedPurchaseOrder = testPurchaseOrder;
    //   fixture.detectChanges();

    //   component.onSubmit();

    //   expect(component.savePurchaseOrder.emit).toHaveBeenCalledTimes(1);
    // });

    it('should close the slider when the form is submitted', () => {
      // const status = { type: 'confirmed', name: 'Confirmed' };
      // component.currentStatus = status;
      // component.selectedPurchaseOrder = testPurchaseOrder;
      spyOn(component.closeContactsPanel, 'emit');
      fixture.detectChanges();

      component.onSubmit();

      expect(component.closeContactsPanel.emit).toHaveBeenCalledWith('close');
    });

    // it('should set a new creation date if creating a new Purchase Order', () => {
    //   component.initForm();
    //   spyOn(component.savePurchaseOrder, 'emit').and.callThrough();
    //   spyOn(component.closeContactsPanel, 'emit');
    //   const status = { type: 'confirmed', name: 'Confirmed' };
    //   component.currentStatus = status;
    //   const testPO: PurchaseOrder = {
    //     id: '',
    //     poNumber: '1234',
    //     status: 'confirmed',
    //     supplier: 'Supplier',
    //     description: 'Description of the Purchase Order',
    //     dateRequired: new Date('2021-01-25T06:28:18.000Z'),
    //     creationDate: null,
    //     internalNotes: 'Notes',
    //   };
    //   component.selectedPurchaseOrder = testPO;
    //   component.savePurchaseOrder.subscribe((purchaseOrder: PurchaseOrder) => {
    //     expect(purchaseOrder.creationDate).not.toBeNull();
    //   });
    //   fixture.detectChanges();

    //   component.onSubmit();
    // });
  });
});
