//TODO UI-UX THIS IS NOT USED NOW, WILL BE DELETED UNTIL RELEASE IF NOT USED UNTIL THEN

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CircuitFilterComponent } from './circuit-filter.component';

describe('CircuitFilterComponent', () => {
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

  it('should log the circuit value when onCircuitValueChanged is called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onCircuitValueChanged(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });

  it('should log the material value when onMaterialValueChanged is called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onMaterialValueChanged(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });

  it('should log the wire size value when onWireSizeValueChanged is called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onWireSizeValueChanged(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });

  it('should log the insulation value when onInsulationValueChanged is called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onInsulationValueChanged(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });
  
  it('should log the wire type value when onWireTypeValueChanged is called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onWireTypeValueChanged(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });
  
  it('should log the circuit value when onAddCircuit is called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onAddCircuit(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });
});