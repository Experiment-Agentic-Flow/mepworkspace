import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { ContactsPanelComponent } from './contacts-panel.component';

describe('ContactsPanelComponent', () => {
  let component: ContactsPanelComponent;
  let fixture: ComponentFixture<ContactsPanelComponent>;

  @Component({ selector: 'mep-ui-slider-panel', template: '' })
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
      declarations: [ ContactsPanelComponent, SliderPanelStub ],
      imports: [ TranslocoTestingModule ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit an event which indicates closing of the purchase orders side panel', () => {
    spyOn(component.closeContactsPanel, 'emit');

    component.closePanel();

    expect(component.closeContactsPanel.emit).toHaveBeenCalledWith('close');
  });
});
