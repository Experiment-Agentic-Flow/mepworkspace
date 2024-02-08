import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import {  CircuitParameterContainerComponent } from './circuit-parameter-container.component';

describe('CircuitParameterContainerComponent', () => {
  let component: CircuitParameterContainerComponent;
  let fixture: ComponentFixture<CircuitParameterContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CircuitParameterContainerComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],   

    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CircuitParameterContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // it('should set the target key to true and all other keys to false', () => {
  //   component.menuState = new Map([
  //     ['key1', true],
  //     ['key2', false],
  //     ['key3', false]
  //   ]);

  //   component.onClick('key2');

  //   expect(component.menuState.get('key1')).toBeFalsy();
  //   expect(component.menuState.get('key2')).toBeTruthy
  //   expect(component.menuState.get('key3')).toBeFalsy();
  // });
});
