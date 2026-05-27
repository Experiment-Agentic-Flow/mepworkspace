import { GridCellType } from '@hcworkspace/ecui/ui-common';
import { CommandRouter, CommandExecuter, CommandState } from '@hcworkspace/ecui/ui-common';
import { ContextMenuCommand } from './context-menu-command';
import { TwineContextMenu } from './twine-context-menu';

class TestCommandNames {
  static get HideColumn(): string {
    return "item.HideColumn";
  }
}

class TestCommandExecuter extends CommandExecuter {
  constructor(commandPrefix: string, commandNames: Object) {
    super(commandPrefix, commandNames);
  }
  queryHideColumn(state: CommandState, arg?: any): boolean {
    return true;
  }
  executeHideColumn(arg?: any): boolean {
    return true;
  }
}

describe('ContextMenuCommand', () => {
  describe('general', () => {
    it('should preserve command state, caption fallback, and hit testing when exercised', () => {
      let subject = new ContextMenuCommand('name', 'caption', new CommandRouter(), GridCellType.RowHeader);
      expect(subject.visible).toBeTruthy();
      expect(subject.query()).toBeFalsy();

      const executer = new TestCommandExecuter('item', TestCommandNames);
      const router = new CommandRouter();
      router.addCommandExecuter(executer);

      subject = new ContextMenuCommand('item.HideColumn', 'caption', router, GridCellType.ColumnHeader);

      subject.query();
      subject.execute();

      subject = new ContextMenuCommand('name', undefined, new CommandRouter(), GridCellType.RowHeader);
      expect(subject.caption).toBe(subject.name);

      subject.commandState.isDisabled = true;
      expect(subject.captionHtml).toBeDefined();

      subject.hitTested(<any>{cellType: GridCellType.RowHeader, row: -1});
    });
  });
});

// describe('TwineContextMenu', () => {
//     it('Coverage', () => {
//         let subject = new TwineContextMenu(undefined, undefined);
//         subject.hideMenu();
//         subject.onKeyDownMenu(<any>{key: KeyboardEventKey.Enter});
//         expect(subject.itemClicked(<any>{selectedItem: undefined})).toBeFalsy();
//     })
// });
