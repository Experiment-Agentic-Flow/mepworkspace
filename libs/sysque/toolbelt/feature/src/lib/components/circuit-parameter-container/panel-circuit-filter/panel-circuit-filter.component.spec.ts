//TODO UI-UX THIS IS NOT USED NOW, WILL BE DELETED UNTIL RELEASE IF NOT USED UNTIL THEN

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { PanelCircuitFilterComponent } from './panel-circuit-filter.component';

describe('PanelCircuitFilterComponent', () => {
  let component: PanelCircuitFilterComponent;
  let fixture: ComponentFixture<PanelCircuitFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PanelCircuitFilterComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
     

    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PanelCircuitFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with three panel values', () => {
    expect(component.panels).toEqual(['panel1', 'panel2', 'panel3']);
  });
  it('should initialize with three voltage values', () => {
    expect(component.voltages).toEqual(['voltage1', 'voltage2', 'voltage3']);
  });

  it('should initialize with three phase values', () => {
    expect(component.phases).toEqual(['phase1', 'phase2', 'phase3']);
  });
  it('should log the event when called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onPanelValueChanged(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });

  it('should log the event when called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onPhaseValueChanged(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });

  it('should log the event when called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onVoltageValueChanged(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });

  it('should log the event when onAddPanel is called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onAddPanel(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });
});
