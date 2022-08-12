/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OkCancelButtonsComponent } from './ok-cancel-buttons.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('OkCancelButtonsComponent', () => {
  let component: OkCancelButtonsComponent;
  let fixture: ComponentFixture<OkCancelButtonsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OkCancelButtonsComponent],
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false }
          }
        }
      ]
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

  it('primaryBoundMethod - with bound object', () => {
    component.parsedValue = 'testValue';
    component.boundObjectName = 'boundObjectName';
    component.boundMethodNamePrimaryButton = 'boundMethodNamePrimaryButton';
    window[component.boundObjectName] = {
      boundMethodNamePrimaryButton(value: string) {
        return value;
      }
    };
    spyOn(window[component.boundObjectName], 'boundMethodNamePrimaryButton');
    spyOn(component.primaryMethod, 'emit').and.callThrough();
    component.primaryBoundMethod();

    expect(window[component.boundObjectName].boundMethodNamePrimaryButton).toHaveBeenCalledTimes(1);
    expect(component.primaryMethod.emit).toHaveBeenCalledTimes(1);
  });

  it('primaryBoundMethod - with parent window', () => {
    component.parsedValue = 'testValue';
    component.boundObjectName = 'boundObjectName';
    window[component.boundObjectName] = undefined;

    spyOn(component.primaryMethod, 'emit').and.callThrough();
    spyOn(window.parent, 'postMessage').and.callThrough();
    component.primaryBoundMethod();

    expect(window.parent.postMessage).toHaveBeenCalledTimes(1);
    expect(component.primaryMethod.emit).toHaveBeenCalledTimes(1);
  });

  it('secondaryBoundMethod', () => {
    component.boundObjectName = 'boundObjectName';
    component.boundMethodNameSecondaryButton = 'boundMethodNameSecondaryButton';

    window[component.boundObjectName] = {
      boundMethodNameSecondaryButton() {}
    };
    spyOn(window[component.boundObjectName], 'boundMethodNameSecondaryButton');
    spyOn(component.secondaryMethod, 'emit').and.callThrough();
    component.secondaryBoundMethod();

    expect(window[component.boundObjectName].boundMethodNameSecondaryButton).toHaveBeenCalledTimes(1);
    expect(component.secondaryMethod.emit).toHaveBeenCalledTimes(1);
  });

  it('secondaryBoundMethod - with parent window', () => {
    component.boundObjectName = 'boundObjectName';
    window[component.boundObjectName] = undefined;

    spyOn(component.secondaryMethod, 'emit').and.callThrough();
    spyOn(window.parent, 'postMessage').and.callThrough();
    component.secondaryBoundMethod();

    expect(window.parent.postMessage).toHaveBeenCalledTimes(1);
    expect(component.secondaryMethod.emit).toHaveBeenCalledTimes(1);
  });
});
