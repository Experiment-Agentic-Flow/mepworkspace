/*
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MessageAlertComponent } from './message-alert.component';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ErrorHandlerService } from '../error-service/error-handler.service';
import * as util from '@hcworkspace/teklamep/shared/utils/error-config';
import { using } from 'jasmine-test-cases';
import { cold } from 'jasmine-marbles';
import { Subscription, of } from 'rxjs';

describe('ErrorHandlerComponent', () => {
  let component: MessageAlertComponent;
  let fixture: ComponentFixture<MessageAlertComponent>;
  let translateService: TranslocoService;
  let errorService: ErrorHandlerService;

  const noDataWarning = { name: 'noData', type: 'warning' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, HttpClientTestingModule],
      declarations: [MessageAlertComponent],
      providers: [
        ErrorHandlerService,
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
    fixture = TestBed.createComponent(MessageAlertComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    translateService = TestBed.inject(TranslocoService);
    errorService = TestBed.inject(ErrorHandlerService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create component', () => {
    expect((component as any).service).toBeTruthy();
  });

  it('closeWebAddressNotFoundWarning', () => {
    component.keyError = { name: 'Web Address Not Found', type: 'warning' };
    fixture.detectChanges();

    component.resetError();

    expect(component.keyError).toEqual(null);
  });

  it('Sending errors', () => {
    ((component as any).service as ErrorHandlerService).handleError(util.generalError);

    expect(component.errorName).toEqual(util.generalError.name);
    expect(component.errorType).toEqual(util.generalError.type);
  });

  it('unsubscribes when destroyed', () => {
    component.subscriptionList.push(new Subscription());
    component.subscriptionList.push(new Subscription());
    const spy = spyOn(component.subscriptionList[0], 'unsubscribe');
    const spyWarning = spyOn(component.subscriptionList[1], 'unsubscribe');

    component.ngOnDestroy();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spyWarning).toHaveBeenCalledTimes(1);
  });

  it('when subscribe is null', () => {
    component.subscriptionList = [];

    expect(component.subscriptionList).toEqual([]);
  });

  using
    .cases(
      [{ keyToDelete: 'Value', anotherKey: 'Value' }, { anotherKey: 'Value' }],
      [{ anotherKey: 'Value' }, { anotherKey: 'Value' }]
    )
    .it('closeWarning', (keyWarning, expectedKeyWarning) => {
      component.keyWarning = keyWarning;

      component.closeWarning('keyToDelete');

      expect(component.keyWarning).toEqual(expectedKeyWarning);
    });

  using
    .cases(
      [null],
      [undefined],
      [
        {
          warning: undefined,
          close: false
        }
      ],
      [
        {
          warning: null,
          close: false
        }
      ]
    )
    .it('showWarning - invalid warning', warning => {
      spyOn(component, 'closeWarning');
      spyOnProperty((component as any).service, 'CurrentKeyWarning', 'get').and.returnValue(of(warning));
      spyOnProperty((component as any).service, 'CurrentKeyError').and.returnValue(cold('|'));
      component.keyWarning = {};

      component.ngOnInit();
      expect(component.keyWarning).toEqual({});
      expect(component.closeWarning).toHaveBeenCalledTimes(0);
    });

  using
    .cases(
      [
        {
          warning: noDataWarning,
          close: false
        },
        {},
        { noData: noDataWarning },
        0
      ],
      [
        {
          warning: noDataWarning,
          close: true
        },
        {},
        {},
        0
      ],
      [
        {
          warning: noDataWarning,
          close: true
        },
        undefined,
        undefined,
        0
      ],
      [
        {
          warning: noDataWarning,
          close: true
        },
        { noData: noDataWarning },
        {},
        1
      ],
      [
        {
          warning: noDataWarning,
          close: false
        },
        { noData: noDataWarning },
        { noData: noDataWarning },
        0
      ]
    )
    .it('showWarning - valid warning', (warning, keyWarning, expectedKeyWarning, closeWarningCalledTimes) => {
      spyOn(component, 'closeWarning').and.callThrough();
      spyOnProperty((component as any).service, 'CurrentKeyWarning', 'get').and.returnValue(of(warning));
      spyOnProperty((component as any).service, 'CurrentKeyError').and.returnValue(cold('|'));
      component.keyWarning = keyWarning;

      component.ngOnInit();
      expect(component.keyWarning).toEqual(expectedKeyWarning);
      expect(component.closeWarning).toHaveBeenCalledTimes(closeWarningCalledTimes);
    });

  it('reset error', () => {

    spyOnProperty((component as any).service, 'ResetErrorsAndWarnings').and.returnValue(of(true));

    component.ngOnInit();
    expect(component.keyError).toEqual(null);
  });
});
