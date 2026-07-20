import { RouterModule } from '@angular/router';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TestHelper } from '../../test-helper';
import { SnackbarEntryMessageType, SnackbarEntryActionType } from './snackbar-entry';
import { SnackbarComponent } from './snackbar.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { APP_BASE_HREF } from '@angular/common';
import { SnackbarColors } from './snackbar.service';

describe(SnackbarComponent.name, () => {
  let comp: SnackbarComponent;
  let fixture: ComponentFixture<SnackbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SnackbarComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        RouterModule.forRoot([]),
      ],
      providers: [{ provide: APP_BASE_HREF, useValue: '/' }, provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(SnackbarComponent);
    comp = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(comp).toBeDefined();
      expect(comp.service).toBeDefined();
    });
  });

  // Tests that exercise rendering and service interactions that don't map to a single component method
  describe('general', () => {
    it('should display message text when an entry is shown', () => {
      showEmptyData('caller', 'Hello World', SnackbarEntryMessageType.Success, SnackbarEntryActionType.Retry);
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById('snackbar-text');
      expect(elem.innerHTML.trim()).toBe(comp.service.entry.message);
      expect(elem.innerHTML.trim()).toBe('Hello World');
    });

    it('should show retry button text when action type is Retry', () => {
      showEmptyData('caller', 'A', SnackbarEntryMessageType.Success, SnackbarEntryActionType.Retry);
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById('snackbar-btn-txt');
      expect(elem.innerHTML).toContain('retry');
    });

    it('should show undo button text when action type is Undo', () => {
      showEmptyData('caller', 'B', SnackbarEntryMessageType.Error, SnackbarEntryActionType.Undo);
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById('snackbar-btn-txt');
      expect(elem.innerHTML).toContain('undo');
    });

    it('should apply warning background color when message type is Warning', () => {
      showEmptyData('caller', 'B', SnackbarEntryMessageType.Warning, SnackbarEntryActionType.Undo);
      fixture.detectChanges();

      expect(comp.service.backGroundColor).toBe(SnackbarColors.warning);
    });

    it('should apply error background color when message type is Error', () => {
      showEmptyData('caller', 'B', SnackbarEntryMessageType.Error, SnackbarEntryActionType.Undo);
      fixture.detectChanges();

      expect(comp.service.backGroundColor).toBe(SnackbarColors.error);
    });

    it('should return false for actionTypeIsUndo and actionTypeIsRetry when no entry exists', () => {
      expect(comp.actionTypeIsUndo).toBe(false);
      expect(comp.actionTypeIsRetry).toBe(false);
    });

    it('should return true for actionTypeIsUndo when entry has Undo action type', () => {
      showEmptyData('caller', 'B', SnackbarEntryMessageType.Success, SnackbarEntryActionType.Undo);

      expect(comp.actionTypeIsUndo).toBe(true);
      expect(comp.actionTypeIsRetry).toBe(false);
    });

    it('should return true for actionTypeIsRetry when entry has Retry action type', () => {
      showEmptyData('caller', 'B', SnackbarEntryMessageType.Success, SnackbarEntryActionType.Retry);

      expect(comp.actionTypeIsRetry).toBe(true);
      expect(comp.actionTypeIsUndo).toBe(false);
    });
  });

  describe('invokeAction', () => {
    it('should call service invokeAction when invokeAction is called', () => {
      const spy = jest.spyOn(comp.service, 'invokeAction');
      comp.invokeAction();
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  function showEmptyData(
    caller: string,
    message: string,
    messageType: SnackbarEntryMessageType,
    actionType: SnackbarEntryActionType
  ) {
    comp.service.show(caller, messageType, message, actionType, (data) => {}, {});
  }

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
