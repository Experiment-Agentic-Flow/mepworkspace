import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import {  CircuitFilterComponent } from './circuit-filter.component';

describe('CircuitParameterContainerComponent', () => {
  let component: CircuitFilterComponent;
  let fixture: ComponentFixture<CircuitFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CircuitFilterComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
     

    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CircuitFilterComponent);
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


});
