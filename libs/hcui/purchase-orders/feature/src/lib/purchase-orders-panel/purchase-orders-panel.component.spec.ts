import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { PurchaseOrdersPanelComponent } from './purchase-orders-panel.component';

describe('PurchaseOrdersPanelComponent', () => {
  let component: PurchaseOrdersPanelComponent;
  let fixture: ComponentFixture<PurchaseOrdersPanelComponent>;

  @Component({ selector: 'mep-ui-slider-panel', template: '' })
  class SliderPanelStub {
    @Input() canTrapFocus = true;
    @Input() isOpen = false;
    @Input() isFooterHidden = false;
    @Input() isHeaderHidden = false;
    @Input() showCloseBtn = true;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        PurchaseOrdersPanelComponent,
        SliderPanelStub
      ],
      imports: [
        TranslocoTestingModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseOrdersPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit an event which indicates closing of the purchase orders side panel', () => {
    spyOn(component.closePurchaseOrdersPanel, 'emit');

    component.closePanel();

    expect(component.closePurchaseOrdersPanel.emit).toHaveBeenCalledWith("close");
  });
});
