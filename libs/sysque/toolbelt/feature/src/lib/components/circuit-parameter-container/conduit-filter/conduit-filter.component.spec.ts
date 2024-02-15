import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ConduitFilterComponent } from './conduit-filter.component';
import { Conduit } from '../circuit-parameter-container.component';

describe('ConduitFilterComponent', () => {
  let component: ConduitFilterComponent;
  let fixture: ComponentFixture<ConduitFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConduitFilterComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConduitFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with three conduit values', () => {
    expect(component.conduits).toEqual(['conduit1', 'conduit2', 'conduit3']);
  });
  it('should initialize with three circuit values', () => {
    expect(component.circuits).toEqual(['circuit1', 'circuit2', 'circuit3']);
  });

  it('should update the "ConduitName" property when onConduitValueChanged is called', () => {
    const event = { value: 'test conduit' };
    component.onConduitValueChanged(event);
    expect(component.ConduitName).toEqual('test conduit');
  });

  it('should update circuitName when onCircuitValueChanged is called', () => {
    const event = { value: 'test circuit' };
    component.onCircuitValueChanged(event);
    expect(component.circuitName).toEqual('test circuit');
  });

  it('should log the event when onAddConduit is called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onAddConduit(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });

  it('should update the "conduittxtFrom" property when onFocusFromOutEvent is called', () => {
    const event = { target: { value: 'test value' } };
    component.onFocusFromOutEvent(event);
    expect(component.conduittxtFrom).toEqual('test value');
  });

  it('should update circuitName when onCircuitValueChanged is called', () => {
    const event = { value: 'test circuit' };
    component.onCircuitValueChanged(event);
    expect(component.circuitName).toEqual('test circuit');
  });

  it('should save the conduit', () => {
    component.conduitsList=[];
    const conduit: Conduit[] = [
      {
        ConduitFrom: "1",
        ConduitTo: "2",
        CircuitName: 'test circuit',
      },
     
    ];
  
    component.conduittxtFrom = "1";
    component.conduittxtTo = "2";
    component.circuitName = 'test circuit';
  
    component.saveConduit(null);
  
    expect(component.conduitsList).toEqual(conduit);
  });
});