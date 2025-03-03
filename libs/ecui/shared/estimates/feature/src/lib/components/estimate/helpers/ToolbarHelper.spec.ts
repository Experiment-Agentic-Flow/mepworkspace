import { CommandRouter } from '@hcworkspace/ecui/ui-common';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { ToolbarHelper } from './ToolbarHelper';
import { UndoRedoToolbarHelper } from '@hcworkspace/ecui/shared/spreadsheet/feature';

describe('ToolbarHelper', () => {
    it('Coverage', () => {
        const subject = new ToolbarHelper(<any>{translate: (key: string) => key});
        expect(subject).toBeDefined();

        const mockSelection = <any>{ isSingleCell: false, isSingleRowSelection: false, isRowSelection: true };
        const mockClipboard = <any>{ containsRowData: false, containsCellData: false };
        subject.updateTooltips(mockSelection, mockClipboard, undefined);

        mockSelection.isRowSelection = false;
        subject.updateTooltips(mockSelection, mockClipboard, undefined);
    })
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
    })
})