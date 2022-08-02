import { CommandInfo } from './command-info';

describe(CommandInfo.name, () => {
    it('should work', () => {
        const info = new CommandInfo();
        expect(info.getMenuLabel('none')).toBe('');
        expect(info.getButtonLabel('none')).toBe('');
        expect(info.getTooltip('none')).toBe('');

        info.entries = [
            {
                commandName: 'name',
                menuLabel: 'text',
                buttonLabel: 'text',
                tooltip: 'text'
            }
        ];
        expect(info.getMenuLabel('name')).toBe('text');
        expect(info.getButtonLabel('name')).toBe('text');
        expect(info.getTooltip('name')).toBe('text');
    });
});