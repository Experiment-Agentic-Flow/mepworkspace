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
    @Input() panelTopPosition = 48;
    @Input() panelHeight = 'calc(100% - 48px)';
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
  });

  it('should create not null contact form', () => {
    expect(component.contactForm).not.toBeNull();
  });

  it('should emit an event which indicates closing of the contacts side panel', () => {
    spyOn(component.closeContactsPanel, 'emit');

    component.closePanel();

    expect(component.closeContactsPanel.emit).toHaveBeenCalledWith('close');
  });

  describe('onSubmit', () => {
    it('should close the slider when the form is submitted', () => {
      component.initForm();
      spyOn(component.closeContactsPanel, 'emit');
      fixture.detectChanges();

      component.onSubmit();

      expect(component.closeContactsPanel.emit).toHaveBeenCalledWith('close');
    });

    it('should not submit contact when the form is invalid', () => {
      component.initForm();
      spyOn(component.closeContactsPanel, 'emit');
      spyOnProperty(component.contactForm,'invalid').and.returnValue(true);

      component.onSubmit();

      expect(component.closeContactsPanel.emit).not.toHaveBeenCalled();
    });
  });
});
