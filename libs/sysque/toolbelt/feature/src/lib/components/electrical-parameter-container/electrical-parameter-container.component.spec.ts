import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import {  ElectricalParameterContainerComponent } from './electrical-parameter-container.component';

describe('RootPathSelectorComponent', () => {
  let component: ElectricalParameterContainerComponent;
  let fixture: ComponentFixture<ElectricalParameterContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ElectricalParameterContainerComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
     

    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ElectricalParameterContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });



});
