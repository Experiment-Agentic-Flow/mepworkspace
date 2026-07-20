import { SnackbarService, SnackbarColors, SnackbarBorderColors, SnackbarTextColors } from './snackbar.service';
import { SnackbarEntryMessageType, SnackbarEntryActionType } from './snackbar-entry';

describe(SnackbarService.name, () => {
  let subject: SnackbarService;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new SnackbarService();
  });

  describe('show', () => {
    it('should create a new entry with all properties when show is called', () => {
      const action = jest.fn();
      const data = { id: 1 };
      subject.show(
        'callerA',
        SnackbarEntryMessageType.Success,
        'Operation done',
        SnackbarEntryActionType.Retry,
        action,
        data
      );

      expect(subject.entry).toBeDefined();
      expect(subject.entry.caller).toBe('callerA');
      expect(subject.entry.message).toBe('Operation done');
      expect(subject.entry.messageType).toBe(SnackbarEntryMessageType.Success);
      expect(subject.entry.actionType).toBe(SnackbarEntryActionType.Retry);
      expect(subject.entry.action).toBe(action);
      expect(subject.entry.data).toBe(data);
    });

    it('should create an entry with undefined action and data when not provided', () => {
      subject.show('callerB', SnackbarEntryMessageType.Warning, 'Warning msg', SnackbarEntryActionType.None);

      expect(subject.entry).toBeDefined();
      expect(subject.entry.action).toBeUndefined();
      expect(subject.entry.data).toBeUndefined();
    });

    it('should emit onShow when show is called', () => {
      const emitSpy = jest.spyOn(subject.onShow, 'emit');
      subject.show('caller', SnackbarEntryMessageType.Success, 'msg', SnackbarEntryActionType.None);

      expect(emitSpy).toHaveBeenCalledTimes(1);
    });

    it('should replace the current entry when show is called with a new message', () => {
      subject.show('caller', SnackbarEntryMessageType.Success, 'First', SnackbarEntryActionType.Retry);
      subject.show('caller', SnackbarEntryMessageType.Success, 'Second', SnackbarEntryActionType.Retry);

      expect(subject.entry).toBeDefined();
      expect(subject.entry.message).toBe('Second');
    });
  });

  describe('invokeAction', () => {
    it('should clear the entry and invoke action with data when invokeAction is called with an action', () => {
      const action = jest.fn();
      const data = { id: 42 };
      subject.show('caller', SnackbarEntryMessageType.Success, 'msg', SnackbarEntryActionType.Undo, action, data);

      subject.invokeAction();

      expect(action).toHaveBeenCalledWith(data);
      expect(subject.entry).toBeUndefined();
    });

    it('should clear the entry without throwing when invokeAction is called with no action defined', () => {
      subject.show('caller', SnackbarEntryMessageType.Success, 'msg', SnackbarEntryActionType.Undo);
      subject.entry.action = undefined;

      subject.invokeAction();

      expect(subject.entry).toBeUndefined();
    });

    it('should do nothing when invokeAction is called with no active entry', () => {
      expect(() => subject.invokeAction()).not.toThrow();
      expect(subject.entry).toBeUndefined();
    });
  });

  describe('clearEntry', () => {
    it('should set entry to undefined when clearEntry is called', () => {
      subject.show('caller', SnackbarEntryMessageType.Success, 'msg', SnackbarEntryActionType.Retry);

      subject.clearEntry();

      expect(subject.entry).toBeUndefined();
    });

    it('should not throw when clearEntry is called with no active entry', () => {
      expect(() => subject.clearEntry()).not.toThrow();
      expect(subject.entry).toBeUndefined();
    });
  });

  describe('backGroundColor', () => {
    it('should return primary color when there is no active entry', () => {
      expect(subject.backGroundColor).toBe(SnackbarColors.primary);
    });

    it('should return success color when entry messageType is Success', () => {
      subject.show('caller', SnackbarEntryMessageType.Success, 'msg', SnackbarEntryActionType.None);
      expect(subject.backGroundColor).toBe(SnackbarColors.success);
    });

    it('should return warning color when entry messageType is Warning', () => {
      subject.show('caller', SnackbarEntryMessageType.Warning, 'msg', SnackbarEntryActionType.None);
      expect(subject.backGroundColor).toBe(SnackbarColors.warning);
    });

    it('should return error color when entry messageType is Error', () => {
      subject.show('caller', SnackbarEntryMessageType.Error, 'msg', SnackbarEntryActionType.None);
      expect(subject.backGroundColor).toBe(SnackbarColors.error);
    });

    it('should return primary color when entry messageType is Primary', () => {
      subject.show('caller', SnackbarEntryMessageType.Primary, 'msg', SnackbarEntryActionType.None);
      expect(subject.backGroundColor).toBe(SnackbarColors.primary);
    });
  });

  describe('textColor', () => {
    it('should return primary text color when there is no active entry', () => {
      expect(subject.textColor).toBe(SnackbarTextColors.primary);
    });

    it('should return success text color when entry messageType is Success', () => {
      subject.show('caller', SnackbarEntryMessageType.Success, 'msg', SnackbarEntryActionType.None);
      expect(subject.textColor).toBe(SnackbarTextColors.success);
    });

    it('should return warning text color when entry messageType is Warning', () => {
      subject.show('caller', SnackbarEntryMessageType.Warning, 'msg', SnackbarEntryActionType.None);
      expect(subject.textColor).toBe(SnackbarTextColors.warning);
    });

    it('should return error text color when entry messageType is Error', () => {
      subject.show('caller', SnackbarEntryMessageType.Error, 'msg', SnackbarEntryActionType.None);
      expect(subject.textColor).toBe(SnackbarTextColors.error);
    });

    it('should return primary text color when entry messageType is Primary', () => {
      subject.show('caller', SnackbarEntryMessageType.Primary, 'msg', SnackbarEntryActionType.None);
      expect(subject.textColor).toBe(SnackbarTextColors.primary);
    });
  });

  describe('borderColor', () => {
    it('should return primary border color when there is no active entry', () => {
      expect(subject.borderColor).toBe(SnackbarBorderColors.primary);
    });

    it('should return success border color when entry messageType is Success', () => {
      subject.show('caller', SnackbarEntryMessageType.Success, 'msg', SnackbarEntryActionType.None);
      expect(subject.borderColor).toBe(SnackbarBorderColors.success);
    });

    it('should return warning border color when entry messageType is Warning', () => {
      subject.show('caller', SnackbarEntryMessageType.Warning, 'msg', SnackbarEntryActionType.None);
      expect(subject.borderColor).toBe(SnackbarBorderColors.warning);
    });

    it('should return error border color when entry messageType is Error', () => {
      subject.show('caller', SnackbarEntryMessageType.Error, 'msg', SnackbarEntryActionType.None);
      expect(subject.borderColor).toBe(SnackbarBorderColors.error);
    });

    it('should return primary border color when entry messageType is Primary', () => {
      subject.show('caller', SnackbarEntryMessageType.Primary, 'msg', SnackbarEntryActionType.None);
      expect(subject.borderColor).toBe(SnackbarBorderColors.primary);
    });
  });
});
