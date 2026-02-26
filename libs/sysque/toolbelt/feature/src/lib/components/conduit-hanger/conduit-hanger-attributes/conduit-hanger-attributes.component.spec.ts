/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConduitHangerAttributesComponent } from './conduit-hanger-attributes.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxButtonComponent, DxSelectBoxComponent, DxNumberBoxComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('ConduitHangerAttributesComponent', () => {
  let component: ConduitHangerAttributesComponent
  let fixture: ComponentFixture<ConduitHangerAttributesComponent>;;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ConduitHangerAttributesComponent,
        MockComponent(DxButtonComponent),
        MockComponent(DxSelectBoxComponent),
        MockComponent(DxNumberBoxComponent)
      ],
      imports: [CommonModule, FormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ConduitHangerAttributesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should toggle projectDataEnabled to true when switchClick is called and projectDataEnabled is initially false', () => {
    component.projectDataEnabled = false;
    component.switchClick();
    expect(component.projectDataEnabled).toBe(true);
  });

  it('should toggle projectDataEnabled to false when switchClick is called and projectDataEnabled is initially true', () => {
    component.projectDataEnabled = true;
    component.switchClick();
    expect(component.projectDataEnabled).toBe(false);
  });
});
