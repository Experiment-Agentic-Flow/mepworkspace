/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SwitchWithLabelVComponent } from './switch-with-label-v.component';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Input, provideZoneChangeDetection } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'modus-switch', template: '',
  standalone: false
})
export class ModusTabsComponentStub {
  @Input() label: string;
}
describe('SwitchWithLabelVComponent', () => {
  let component: SwitchWithLabelVComponent;
  let fixture: ComponentFixture<SwitchWithLabelVComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SwitchWithLabelVComponent],
      imports: [CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SwitchWithLabelVComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should switch and change the value', () => {
    const emitSpy = jest.spyOn(component.onProcessToggleChange, 'emit');
    component.label = 'Test Label';
    const detail = true;
    component.label = '';
    component.items = [];
    component.switchClick({ detail });

    expect(component.items.length).toBe(2);
    expect(component.items[0]).toBe(component.label);
    expect(component.items[1]).toBe(detail);
    expect(emitSpy).toHaveBeenCalledWith(component.items);
  });
});
