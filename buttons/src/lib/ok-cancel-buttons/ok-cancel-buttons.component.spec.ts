/*
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OkCancelButtonsComponent } from './ok-cancel-buttons.component';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { using } from 'jasmine-test-cases';
import { TranslateService, TranslateModule } from '@ngx-translate/core';

describe('OkCancelButtonsComponent', () => {
  let component: OkCancelButtonsComponent;
  let fixture: ComponentFixture<OkCancelButtonsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OkCancelButtonsComponent],
      imports: [DxButtonModule, HttpClientModule, TranslateModule.forRoot()]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OkCancelButtonsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('check primary text button with value', () => {
    UserConfig.trimbleId = 'test';

    component.ngOnInit();

    expect(component.primaryButtonTextName).toEqual('edit');
  });

  it('check primary text button without value', () => {
    UserConfig.trimbleId = null;

    component.ngOnInit();

    expect(component.primaryButtonTextName).not.toEqual('edit');
  });

  using
    .cases([null, 'Flowpath', 'draw'], [null, null, 'place'])
    .it('1', (trimbleID, category, expectedResult) => {
      UserConfig.trimbleId = trimbleID;
      UserConfig.category = category;

      component.ngOnInit();

      expect(component.primaryButtonTextName).toEqual(expectedResult);
    });
});
