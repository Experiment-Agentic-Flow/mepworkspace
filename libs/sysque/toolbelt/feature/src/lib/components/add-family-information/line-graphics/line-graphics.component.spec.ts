/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { LineGraphicsComponent } from './line-graphics.component';
import { LineGraphicsDialogConfig } from './types';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AngularDraggableModule } from 'angular2-draggable';
import { SysqueSelectBoxModule } from '../../../../../../../shared/ui/src/lib/components/sysque-select-box';
import { MockModule } from 'ng-mocks';
import { ColorPickerModule } from 'ngx-color-picker';

describe('LineGraphicsComponent', () => {
  let component: LineGraphicsComponent;
  let mockConfig: LineGraphicsDialogConfig;

  beforeEach(async () => {
    mockConfig = {
      color: '240,28,28',
      patterns: ['solid', 'dashed'],
      currentPattern: 'solid',
      lineWeight: 1,
      apply: jest.fn(),
      close: jest.fn(),
    };
    TestBed.configureTestingModule({
      declarations: [LineGraphicsComponent],
      imports: [
        CommonModule,
        FormsModule,
        MockModule(AngularDraggableModule),
        MockModule(ColorPickerModule),
        MockModule(SysqueSelectBoxModule),
      ],
    }).compileComponents();

    component = new LineGraphicsComponent();
    component.config = mockConfig;
  });

  it('should initialize with correct values', () => {
    component.ngOnInit();

    expect(component.currentColor).toBe('#f01c1c');
    expect(component.patterns).toEqual(['solid', 'dashed']);
    expect(component.currentPattern).toBe('solid');
    expect(component.currentLineWeight).toBe(1);
  });

  it('should change color correctly', () => {
    component.onColorChange('blue');

    expect(component.currentColor).toBe('blue');
  });

  it('should apply changes correctly', () => {
    component.currentColor = '#f01c1c';
    component.currentPattern = 'dashed';
    component.currentLineWeight = 2;

    component.applyChanges();

    expect(mockConfig.color).toBe('240,28,28');
    expect(mockConfig.currentPattern).toBe('dashed');
    expect(mockConfig.lineWeight).toBe(2);
    expect(mockConfig.apply).toHaveBeenCalled();
  });

  it('should discard changes correctly', () => {
    component.currentColor = 'blue';
    component.currentPattern = 'dashed';
    component.currentLineWeight = 2;

    component.discardChanges();

    expect(component.currentColor).toBe('#f01c1c');
    expect(component.patterns).toEqual(['solid', 'dashed']);
    expect(component.currentPattern).toBe('solid');
    expect(component.currentLineWeight).toBe(1);
  });

  it('should change the current pattern on onPatternChange', () => {
    const newPattern = 'test';
    component.onPatternChange(newPattern);
    expect(component.currentPattern).toBe(newPattern);
  });
});
