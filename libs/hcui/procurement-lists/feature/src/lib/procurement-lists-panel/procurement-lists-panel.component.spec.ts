import { TranslocoTestingModule } from '@ngneat/transloco';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcurementListsPanelComponent } from './procurement-lists-panel.component';
import { Component, Input } from '@angular/core';

describe('ProcurementListsPanelComponent', () => {
  let component: ProcurementListsPanelComponent;
  let fixture: ComponentFixture<ProcurementListsPanelComponent>;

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
      declarations: [ ProcurementListsPanelComponent, SliderPanelStub ],
      imports: [TranslocoTestingModule]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcurementListsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit an event which indicates closing of the procurement lists side panel', () => {
    spyOn(component.closeProcurementListsPanel, 'emit');

    component.onClosePanel();

    expect(component.closeProcurementListsPanel.emit).toHaveBeenCalledWith('close');
  });
});
