import { SnackbarService, SnackbarColors } from './snackbar.service';
import { SnackbarEntryMessageType, SnackbarEntryActionType } from './snackbar-entry';
import { TestBed } from '@angular/core/testing';

describe(SnackbarService.name, () => {
  function showEmptyData(
    subject: SnackbarService,
    caller: string,
    message: string,
    messageType: SnackbarEntryMessageType,
    actionType: SnackbarEntryActionType
  ) {
    subject.show(caller, messageType, message, actionType);
    subject.show(caller, messageType, message, actionType, data => {}, {});
  }

  describe('entry', () => {
    it('should be empty for new one', () => {
      const subject = new SnackbarService();
      expect(subject.entry).toBeUndefined();
      expect(subject.backGroundColor).toBe(SnackbarColors.primary);
    });
  });

  describe('show', () => {
    it('should work properly for reversible entry', () => {
      const subject = new SnackbarService();
      showEmptyData(subject, 'caller', 'A', SnackbarEntryMessageType.Success, SnackbarEntryActionType.Retry);
      expect(subject.entry).toBeDefined();

      const entry = subject.entry;
      expect(entry.caller).toBe('caller');
      expect(entry.message).toBe('A');
    });

    it('should bump out current entry for new one', () => {
      const subject = new SnackbarService();
      showEmptyData(subject, 'caller', 'A', SnackbarEntryMessageType.Success, SnackbarEntryActionType.Retry);
      showEmptyData(subject, 'caller', 'B', SnackbarEntryMessageType.Success, SnackbarEntryActionType.Retry);

      expect(subject.entry).toBeDefined();
      expect(subject.entry.message).toBe('B');
    });
  });

  describe('invokeAction', () => {
    it('should work properly for undo', () => {
      const subject = new SnackbarService();
      showEmptyData(subject, 'caller', 'A', SnackbarEntryMessageType.Success, SnackbarEntryActionType.Undo);

      subject.invokeAction();
      expect(subject.entry).toBeUndefined();

      subject.invokeAction();
      expect(subject.entry).toBeUndefined();

      showEmptyData(subject, 'caller', 'A', SnackbarEntryMessageType.Success, SnackbarEntryActionType.Undo);
      expect(subject.entry).toBeDefined();

      subject.entry.action = undefined;
      subject.invokeAction();
      expect(subject.entry).toBeUndefined();
    });
  });

  describe('clearEntry', () => {
    it('should work properly for router switch', () => {
      const subject = new SnackbarService();
      showEmptyData(subject, 'caller', 'A', SnackbarEntryMessageType.Success, SnackbarEntryActionType.Retry);
      subject.clearEntry();
      expect(subject.entry).toBeUndefined();
    });
  });

  describe('backGroundColor', () => {
    it('should show right background color for error', () => {
      const subject = new SnackbarService();
      showEmptyData(subject, 'caller', 'A', SnackbarEntryMessageType.Error, SnackbarEntryActionType.None);
      expect(subject.backGroundColor).toBe(SnackbarColors.error);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
