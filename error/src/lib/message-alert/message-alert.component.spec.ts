/*
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MessageAlertComponent } from './message-alert.component';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ErrorHandlerService } from '../error-service/error-handler.service';
import * as util from '@contentselectorworkspacenew/shared/utils/error-config';
import { using } from 'jasmine-test-cases';
import { cold } from '@nrwl/nx/testing';
import { of } from 'rxjs/internal/observable/of';

describe('ErrorHandlerComponent', () => {
  let component: MessageAlertComponent;
  let fixture: ComponentFixture<MessageAlertComponent>;
  let translateService: TranslocoService;
  let errorService: ErrorHandlerService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, HttpClientTestingModule],
      declarations: [MessageAlertComponent],
      providers: [ErrorHandlerService]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MessageAlertComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    translateService = TestBed.get(TranslocoService);
    errorService = TestBed.get(ErrorHandlerService);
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
    spyOn(component, 'closeWebAdressNotFoundWarning').and.callThrough();

    component.closeWebAdressNotFoundWarning();

    expect(component.closeWebAdressNotFoundWarning).toHaveBeenCalled();
    expect(component.keyError).toEqual(null);
  });

  it('Sending errors', () => {
    ((component as any).service as ErrorHandlerService).handleError(
      util.generalError
    );

    expect(component.errorName).toEqual(util.generalError.name);
    expect(component.errorType).toEqual(util.generalError.type);
  });

  it('unsubscribes when destroyed', () => {
    const spy = spyOn(component.subError, 'unsubscribe');
    const spyWarning = spyOn(component.subWarning, 'unsubscribe');

    component.ngOnDestroy();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spyWarning).toHaveBeenCalledTimes(1);
  });

  it('when subscribe is null', () => {
    component.subError = null;
    component.subWarning = null;
    component.ngOnDestroy();

    expect(component.subError).toBeNull();
    expect(component.subWarning).toBeNull();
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
      spyOnProperty(
        (component as any).service,
        'CurrentKeyWarning',
        'get'
      ).and.returnValue(of(warning));
      spyOnProperty(
        (component as any).service,
        'CurrentKeyError'
      ).and.returnValue(cold('|'));
      component.keyWarning = {};

      component.ngOnInit();
      expect(component.keyWarning).toEqual({});
      expect(component.closeWarning).toHaveBeenCalledTimes(0);
    });

  using
    .cases(
      [
        {
          warning: { name: 'noData', type: 'warning' },
          close: false
        },
        {},
        { noData: { name: 'noData', type: 'warning' } },
        0
      ],
      [
        {
          warning: { name: 'noData', type: 'warning' },
          close: true
        },
        {},
        {},
        0
      ],
      [
        {
          warning: { name: 'noData', type: 'warning' },
          close: true
        },
        undefined,
        undefined,
        0
      ],
      [
        {
          warning: { name: 'noData', type: 'warning' },
          close: true
        },
        { noData: { name: 'noData', type: 'warning' } },
        {},
        1
      ],
      [
        {
          warning: { name: 'noData', type: 'warning' },
          close: false
        },
        { noData: { name: 'noData', type: 'warning' } },
        { noData: { name: 'noData', type: 'warning' } },
        0
      ]
    )
    .it(
      'showWarning - valid warning',
      (warning, keyWarning, expectedKeyWarning, closeWarningCalledTimes) => {
        spyOn(component, 'closeWarning').and.callThrough();
        spyOnProperty(
          (component as any).service,
          'CurrentKeyWarning',
          'get'
        ).and.returnValue(of(warning));
        spyOnProperty(
          (component as any).service,
          'CurrentKeyError'
        ).and.returnValue(cold('|'));
        component.keyWarning = keyWarning;

        component.ngOnInit();
        expect(component.keyWarning).toEqual(expectedKeyWarning);
        expect(component.closeWarning).toHaveBeenCalledTimes(
          closeWarningCalledTimes
        );
      }
    );
});
