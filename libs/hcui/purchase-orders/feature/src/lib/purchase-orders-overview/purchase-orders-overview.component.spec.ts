import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SliderPanelComponent, UiCommonTestDoublesModule } from '@hcworkspace/ui-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';

import { PurchaseOrdersOverviewComponent } from './purchase-orders-overview.component';

describe('PurchaseOrdersOverviewComponent', () => {
  let component: PurchaseOrdersOverviewComponent;
  let fixture: ComponentFixture<PurchaseOrdersOverviewComponent>;

  @Component({ selector: 'mep-purchase-orders-panel', template: '' })
  class PurchaseOrdersPanelStub {
    @Input() isPanelOpen: boolean = false;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        PurchaseOrdersOverviewComponent,
        PurchaseOrdersPanelStub,
        MockComponent(SliderPanelComponent)
      ],
      imports: [
        TranslocoTestingModule,
        UiCommonTestDoublesModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseOrdersOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open the purchase orders side panel', () => {
    fixture = TestBed.createComponent(PurchaseOrdersOverviewComponent);
    component = fixture.componentInstance;
    component.isCreatePurchaseOrderPanelOpen = false;

    component.createNewPurchaseOrder();

    expect(component.isCreatePurchaseOrderPanelOpen).toBeTruthy();
  });

  it('should close the purchase orders side panel', () => {
    fixture = TestBed.createComponent(PurchaseOrdersOverviewComponent);
    component = fixture.componentInstance;
    component.isCreatePurchaseOrderPanelOpen = true;

    component.closePurchaseOrdersPanel();

    expect(component.isCreatePurchaseOrderPanelOpen).toBeFalsy();
  });
});
