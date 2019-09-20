/*
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { MessageAlertComponent } from './message-alert.component';
import { TranslateModule } from '@ngx-translate/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ErrorHandlerService } from '../error-service/error-handler.service';
import { By } from '@angular/platform-browser';
import * as util from '@contentselectorworkspacenew/shared/utils/error-config';

describe('ErrorHandlerComponent', () => {
  let component: MessageAlertComponent;
  let fixture: ComponentFixture<MessageAlertComponent>;
  let translateService: TranslateService;
  let errorService: ErrorHandlerService;
  let spyUse: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot(), HttpClientTestingModule],
      declarations: [MessageAlertComponent],
      providers: [ErrorHandlerService]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MessageAlertComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    translateService = TestBed.get(TranslateService);
    errorService = TestBed.get(ErrorHandlerService);
    spyUse = spyOn(translateService, 'use').and.callThrough();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create component', () => {
    expect((component as any).service).toBeTruthy();
  });

  it('closeWarning', () => {
    component.keyWarning = { name: 'No Data', type: 'error' };
    fixture.detectChanges();
    spyOn(component, 'closeWarning').and.callThrough();

    component.closeWarning();

    expect(component.closeWarning).toHaveBeenCalled();
    expect(component.keyWarning).toEqual(null);
  });

  it('closeWebAddressNotFoundWarning', () => {
    component.keyError = { name: 'Web Address Not Found', type: 'warning' };
    fixture.detectChanges();
    spyOn(component, 'closeWebAdressNotFoundWarning').and.callThrough();

    component.closeWebAdressNotFoundWarning();

    expect(component.closeWebAdressNotFoundWarning).toHaveBeenCalled();
    expect(component.keyError).toEqual(null);
  });

  it('Sending warning', () => {
    ((component as any).service as ErrorHandlerService).noDataError();

    expect(component.warningName).toEqual(util.noData.name);
    expect(component.warningType).toEqual(util.noData.type);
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

  it('should use default language', () => {
    spyOn(translateService, 'getBrowserLang').and.returnValue('fr');
    component = new MessageAlertComponent(translateService, errorService);
    expect(spyUse).toHaveBeenCalledWith(translateService.getDefaultLang());
  });
});
