import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ConduitFilterComponent } from './conduit-filter.component';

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

  it('should log the event when called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onConduitValueChanged(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });

  it('should log the event when called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onCircuitValueChanged(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });

  it('should log the event when onAddConduit is called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onAddConduit(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });
});