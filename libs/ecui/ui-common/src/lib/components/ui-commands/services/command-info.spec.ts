import { CommandInfo } from './command-info';

describe(CommandInfo.name, () => {
  let subject: CommandInfo;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new CommandInfo();
  });

  describe('when command is not registered', () => {
    it('should return empty string for all label methods when command is unknown', () => {
      expect(subject.getMenuLabel('unknown')).toBe('');
      expect(subject.getButtonLabel('unknown')).toBe('');
      expect(subject.getTooltip('unknown')).toBe('');
    });
  });

  describe('when command is registered', () => {
    it('should return menu label, button label, and tooltip when command matches an entry', () => {
      subject.entries = [{ commandName: 'save', menuLabel: 'Save', buttonLabel: 'Save Btn', tooltip: 'Save the file' }];

      expect(subject.getMenuLabel('save')).toBe('Save');
      expect(subject.getButtonLabel('save')).toBe('Save Btn');
      expect(subject.getTooltip('save')).toBe('Save the file');
    });

    it('should return empty string for all label methods when command does not match any registered entry', () => {
      subject.entries = [{ commandName: 'save', menuLabel: 'Save', buttonLabel: 'Save Btn', tooltip: 'Save the file' }];

      expect(subject.getMenuLabel('delete')).toBe('');
      expect(subject.getButtonLabel('delete')).toBe('');
      expect(subject.getTooltip('delete')).toBe('');
    });

    it('should return correct labels for matching entry when multiple entries are registered', () => {
      subject.entries = [
        { commandName: 'save', menuLabel: 'Save', buttonLabel: 'Save Btn', tooltip: 'Save the file' },
        { commandName: 'delete', menuLabel: 'Delete', buttonLabel: 'Delete Btn', tooltip: 'Delete the item' },
      ];

      expect(subject.getMenuLabel('delete')).toBe('Delete');
      expect(subject.getButtonLabel('delete')).toBe('Delete Btn');
      expect(subject.getTooltip('delete')).toBe('Delete the item');
    });
  });
});
