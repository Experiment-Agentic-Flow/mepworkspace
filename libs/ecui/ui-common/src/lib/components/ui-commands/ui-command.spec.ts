import { CommandRouter } from './services/command-router';
import { UiCommand } from './ui-command';

describe(UiCommand.name, () => {
  describe('constructor', () => {
    it('should be able to create command, execute and query', () => {
      const subject = new UiCommand('name', new CommandRouter());
      expect(subject).toBeDefined();
      expect(subject.disabled).toBeFalsy();
      expect(subject.checked).toBeFalsy();
      expect(subject.hidden).toBeFalsy();
      expect(subject.checkable).toBeFalsy();
      expect(subject.query()).toBeFalsy();
      expect(subject.execute()).toBeFalsy();

      jest.spyOn(subject.commandRouter, 'execute').mockReturnValue(true as any);
      jest.spyOn(subject.commandRouter, 'query').mockReturnValue(true as any);

      expect(subject.query('')).toBeTruthy();
      expect(subject.execute('')).toBeTruthy();
    });
  });
});
