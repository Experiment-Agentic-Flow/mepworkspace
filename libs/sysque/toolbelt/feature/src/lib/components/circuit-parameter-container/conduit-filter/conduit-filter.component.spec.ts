//TODO UI-UX THIS IS NOT USED NOW, WILL BE DELETED UNTIL RELEASE IF NOT USED UNTIL THEN

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ConduitFilterComponent } from './conduit-filter.component';
import { Conduit } from '../../../models/conduit-info';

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

  it('should update the "conduitName" property when onConduitValueChanged is called', () => {
    const event = { value: 'test conduit' };
    component.onConduitValueChanged(event);
    expect(component.conduitName).toEqual('test conduit');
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

  it('should update the "conduitTxtFrom" property when onFocusFromOutEvent is called', () => {
    const event = { target: { value: 'test value' } };
    component.onFocusFromOutEvent(event);
    expect(component.conduitTxtFrom).toEqual('test value');
  });

  it('should update circuitName when onCircuitValueChanged is called', () => {
    const event = { value: 'test circuit' };
    component.onCircuitValueChanged(event);
    expect(component.circuitName).toEqual('test circuit');
  });

  it('should update the "conduitTxtTo" property when onFocusToOutEvent is called', () => {
    const event = { target: { value: 'test value' } };
    component.onFocusToOutEvent(event);
    expect(component.conduitTxtTo).toEqual('test value');
  });

  it('should save the conduit', () => {
    component.conduitsList = [];
    const conduit: Conduit[] = [
      {
        conduitFrom: '1',
        conduitTo: '2',
        circuitName: 'test circuit',
      },
    ];

    component.conduitTxtFrom = '1';
    component.conduitTxtTo = '2';
    component.circuitName = 'test circuit';

    component.saveConduit(null);

    expect(component.conduitsList).toEqual(conduit);
  });
});
