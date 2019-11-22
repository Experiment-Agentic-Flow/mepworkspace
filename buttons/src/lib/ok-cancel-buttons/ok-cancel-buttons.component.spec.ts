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

  it('primaryBoundMethod', () => {
    component.parsedValue = 'testValue';
    component.boundObjectName = 'boundObjectName';
    component.boundMethodNamePrimaryButton = 'boundMethodNamePrimaryButton';
    window[component.boundObjectName] = {
      boundMethodNamePrimaryButton(value: string) {
        return value;
      }
    };
    spyOn(window[component.boundObjectName], 'boundMethodNamePrimaryButton');
    component.primaryBoundMethod();

    expect(
      window[component.boundObjectName].boundMethodNamePrimaryButton
    ).toHaveBeenCalledTimes(1);
  });

  it('secondaryBoundMethod', () => {
    component.boundObjectName = 'boundObjectName';
    component.boundMethodNameSecondaryButton = 'boundMethodNameSecondaryButton';

    window[component.boundObjectName] = {
      boundMethodNameSecondaryButton() {}
    };
    spyOn(window[component.boundObjectName], 'boundMethodNameSecondaryButton');
    component.secondaryBoundMethod();

    expect(
      window[component.boundObjectName].boundMethodNameSecondaryButton
    ).toHaveBeenCalledTimes(1);
  });
});
