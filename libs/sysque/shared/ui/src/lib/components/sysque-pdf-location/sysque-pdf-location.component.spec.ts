/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysquePdfLocationComponent } from './sysque-pdf-location.component';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { DxButtonComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SysquePdfLocationComponent', () => {
  let component: SysquePdfLocationComponent;
  let fixture: ComponentFixture<SysquePdfLocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysquePdfLocationComponent, MockComponent(DxButtonComponent)],
      imports: [ CommonModule ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysquePdfLocationComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit attachFileClicked event when onAttachFileClicked is called', () => {
    const spy = jest.spyOn(component.attachFileClicked, 'emit');
    component.onAttachFileClicked();
    expect(spy).toHaveBeenCalled();
  });

  it('should emit openPdf event when onOpenPdf is called', () => {
    const spy = jest.spyOn(component.openPdf, 'emit');
    component.onOpenPdf();
    expect(spy).toHaveBeenCalled();
  });
});
