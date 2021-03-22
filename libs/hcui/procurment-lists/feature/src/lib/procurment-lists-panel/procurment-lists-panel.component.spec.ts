import { TranslocoTestingModule } from '@ngneat/transloco';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcurmentListsPanelComponent } from './procurment-lists-panel.component';
import { Component, Input } from '@angular/core';

describe('ProcurmentListsPanelComponent', () => {
  let component: ProcurmentListsPanelComponent;
  let fixture: ComponentFixture<ProcurmentListsPanelComponent>;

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
      declarations: [ ProcurmentListsPanelComponent, SliderPanelStub ],
      imports: [TranslocoTestingModule]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcurmentListsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit an event which indicates closing of the procurment lists side panel', () => {
    spyOn(component.closeProcurmentListsPanel, 'emit');

    component.onClosePanel();

    expect(component.closeProcurmentListsPanel.emit).toHaveBeenCalledWith('close');
  });
});
