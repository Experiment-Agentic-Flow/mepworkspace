import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DirectCostsPanelComponent } from './direct-costs-panel.component';

describe('DirectCostsPanelComponent', () => {
  let component: DirectCostsPanelComponent;
  let fixture: ComponentFixture<DirectCostsPanelComponent>;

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
      declarations: [DirectCostsPanelComponent, SliderPanelStub],
      imports: [TranslocoTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DirectCostsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit an event which indicates closing of the Direct Costs side panel', () => {
    spyOn(component.onCloseDirectCostsPanel, 'emit');
    fixture.detectChanges();

    component.onClosePanel();

    expect(component.onCloseDirectCostsPanel.emit).toHaveBeenCalledWith('close');
  });
});
