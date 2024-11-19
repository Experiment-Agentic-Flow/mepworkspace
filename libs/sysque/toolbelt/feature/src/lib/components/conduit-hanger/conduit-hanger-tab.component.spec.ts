/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConduitHangerTabComponent } from './conduit-hanger-tab.component';
import { CommonModule } from '@angular/common';
import { MockModule } from 'ng-mocks';
import { SysqueTabModule } from '../../../../../../shared/ui/src/lib/components/sysque-tab/sysque-tab.module';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('ConduitHangerTabComponent', () => {
  let component: ConduitHangerTabComponent
  let fixture: ComponentFixture<ConduitHangerTabComponent>;;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConduitHangerTabComponent],
      imports: [CommonModule, MockModule(SysqueTabModule)],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(ConduitHangerTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('loadData', () => {
    it('should load data correctly', () => {
      component.loadData();

      expect(component.content.length).toBe(3);
      expect(component.content[0].name).toBe('Attributes');
      expect(component.content[1].name).toBe('Placement');
      expect(component.content[2].name).toBe('Nominal Sizes');
    });
  });

  describe('titleClick', () => {
    it('should handle title click', () => {
      const spy = jest.spyOn(component, 'titleClick');
      const event = {};

      component.titleClick(event);

      expect(spy).toHaveBeenCalledWith(event);
    });
  });
});
