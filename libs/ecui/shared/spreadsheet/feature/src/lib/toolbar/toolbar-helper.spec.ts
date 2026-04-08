import { CommandRouter } from '@hcworkspace/ecui/ui-common';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { ToolbarHelper, ToolbarItem, UndoRedoToolbarHelper } from './toolbar-helper';

describe('ToolbarItem', () => {
    it('should create a ToolbarItem with correct properties', () => {
        const item = new ToolbarItem("id", "icon", "cmdName", true, true);
        expect(item).toBeDefined();
        expect(item.id).toBe("id");
        expect(item.icon).toBe("icon");
        expect(item.cmdName).toBe("cmdName");
        expect(item.isSvgIcon).toBe(true);
        expect(item.isCheckable).toBe(true);
    })

    it('should create a ToolbarItem with pressed icon', () => {
        const item = new ToolbarItem("id", "icon", "cmdName", true, true).withPressedIcon("pressedIcon");
        expect(item).toBeDefined();
        expect(item.pressedIcon).toBe("pressedIcon");
    })

    it('should create a separator', () => {
        const item = ToolbarItem.createSeparator('separator-id');
        expect(item).toBeDefined();
        expect(item.isSeparator()).toBe(true);
    })
});

describe('ToolbarHelper', () => {
    it('Coverage', () => {
        const subject = new ToolbarHelper(<any>{translate: (key: string) => key}, [new ToolbarItem("1", "a", "b")]);
        expect(subject).toBeDefined();

        const mockSelection = <any>{ isSingleCell: false, isSingleRowSelection: false, isRowSelection: true };
        const mockClipboard = <any>{ containsRowData: false, containsCellData: false };
        subject.updateTooltips(mockSelection, mockClipboard, undefined);

        mockSelection.isRowSelection = false;
        subject.updateTooltips(mockSelection, mockClipboard, undefined);
    })

    it('should not update separator tooltips', () => {
        const separator = ToolbarItem.createSeparator('separator-id');
        const actionItem = new ToolbarItem('1', 'a', 'b');
        const subject = new ToolbarHelper(<any>{translate: (key: string) => key}, [separator, actionItem]);

        subject.updateTooltips(undefined, undefined, undefined);

        expect(separator.toolTip).toBe('');
        expect(actionItem.toolTip).toBe('commands.labels.b');
    });
});

describe(UndoRedoToolbarHelper.name, () => {
    it('Coverage', () => {
        const subject = new UndoRedoToolbarHelper(<any>{translate: (key: string) => key});
        expect(subject).toBeDefined();

        subject.setUndoRedoStack(new UndoRedoStack());
        subject.setCommandRouter(new CommandRouter());

        subject.updateToolbarButtonTooltips();
        subject.onToolbarButton('undo');
        subject.onToolbarButton('redo');

        subject.destroy();
    });
});
