/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { CustomItemsTakeoffPanelComponent } from './custom-items-takeoff-panel.component';

describe('CustomItemsTakeoffPanelComponent', () => {
  let component: CustomItemsTakeoffPanelComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffPanelComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CustomItemsTakeoffPanelComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomItemsTakeoffPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
