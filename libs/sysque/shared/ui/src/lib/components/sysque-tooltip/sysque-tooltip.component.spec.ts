/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed, ComponentFixture } from '@angular/core/testing';
import { SysqueTooltipComponent } from './sysque-tooltip.component';
import { TooltipItem } from '../../../../../../toolbelt/data-access/src/lib/domain/tooltip-item';
import { CommonModule } from '@angular/common';
import { MockComponent, MockDirective } from 'ng-mocks';
import { DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SysqueTooltipComponent', () => {
  let component: SysqueTooltipComponent;
  let fixture: ComponentFixture<SysqueTooltipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueTooltipComponent, MockComponent(DxTooltipComponent), MockDirective(DxTemplateDirective)],
      imports: [ CommonModule ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueTooltipComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return true if tooltipItem has color', () => {
    const tooltipItem: TooltipItem = { header: 'Service Color', value: 'red', valueAsArray: [] };
    expect(component.hasColor(tooltipItem)).toBeTruthy();
  });

  it('should return false if tooltipItem does not have color', () => {
    const tooltipItem: TooltipItem = { header: 'Some Other Header', value: '', valueAsArray: [] };
    expect(component.hasColor(tooltipItem)).toBeFalsy();
  });

  it('should return HTML content based on tooltipItem', () => {
    const tooltipItem1: TooltipItem = { header: 'Sizes', value: 'XL, L, M', valueAsArray: ['XL', 'L', 'M'] };
    const tooltipItem2: TooltipItem = { header: 'Service Color', value: 'red', valueAsArray: [] };
    const tooltipItem3: TooltipItem = { header: 'Some Other Header', value: 'Value', valueAsArray: [] };

    expect(component.getHtmlContent(tooltipItem1)).toEqual({ templateName: 'size', data: ['XL', 'L', 'M'] });
    expect(component.getHtmlContent(tooltipItem2)).toEqual({ templateName: 'color', data: 'red' });
    expect(component.getHtmlContent(tooltipItem3)).toEqual({ templateName: 'default', data: ['Value'] });
  });

  it('should return true if string ends with "*" when string is not an array', () => {
    const str: string = 'test*';
    expect(component.endsWith(str)).toBeTruthy();
  });

  it('should return false if string does not end with "*" when string is not an array', () => {
    const str: string = 'test';
    expect(component.endsWith(str)).toBeFalsy();
  });

  it('should return empty string when slice is not the last item', () => {
    const str: string = 'test';
    expect(component.slice(str, false)).toEqual('test,');
  });

  it('should return string itself when slice is the last item', () => {
    const str: string = 'test';
    expect(component.slice(str, true)).toEqual('test');
  });
});
