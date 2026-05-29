import { GridCellType } from '@hcworkspace/ecui/ui-common';
import { CommandRouter, CommandExecuter, CommandState } from '@hcworkspace/ecui/ui-common';
import { ContextMenuCommand } from './context-menu-command';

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
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should default visible to true when created', () => {
    const subject = new ContextMenuCommand('name', 'caption', new CommandRouter(), GridCellType.RowHeader);

    expect(subject.visible).toBe(true);
  });

  it('should return false for query when no command handler is registered', () => {
    const subject = new ContextMenuCommand('name', 'caption', new CommandRouter(), GridCellType.RowHeader);

    expect(subject.query()).toBe(false);
  });

  it('should use name as caption when caption is undefined', () => {
    const subject = new ContextMenuCommand('name', undefined, new CommandRouter(), GridCellType.RowHeader);

    expect(subject.caption).toBe('name');
  });

  it('should preserve provided caption when caption is defined', () => {
    const subject = new ContextMenuCommand('name', 'My Caption', new CommandRouter(), GridCellType.RowHeader);

    expect(subject.caption).toBe('My Caption');
  });

  it('should return disabled-styled captionHtml when command is disabled', () => {
    const subject = new ContextMenuCommand('name', 'My Label', new CommandRouter(), GridCellType.RowHeader);
    subject.commandState.isDisabled = true;

    const html = subject.captionHtml;

    expect(html).toContain('My Label');
    expect(html).toContain('cursor: default');
    expect(html).toContain('color: #909090');
  });

  it('should return plain div captionHtml when command is enabled', () => {
    const subject = new ContextMenuCommand('name', 'My Label', new CommandRouter(), GridCellType.RowHeader);
    subject.commandState.isDisabled = false;

    const html = subject.captionHtml;

    expect(html).toBe('<div>My Label</div>');
  });

  it('should set visible to true when hitTested with matching cell type', () => {
    const subject = new ContextMenuCommand('name', 'caption', new CommandRouter(), GridCellType.RowHeader);

    subject.hitTested(<any>{ cellType: GridCellType.RowHeader, row: 0 });

    expect(subject.visible).toBe(true);
  });

  it('should set visible to false when hitTested with non-matching cell type', () => {
    const subject = new ContextMenuCommand('name', 'caption', new CommandRouter(), GridCellType.RowHeader);

    subject.hitTested(<any>{ cellType: GridCellType.ColumnHeader, row: 0 });

    expect(subject.visible).toBe(false);
  });

  it('should delegate query to command router and return result when handler is registered', () => {
    const executer = new TestCommandExecuter('item', TestCommandNames);
    const router = new CommandRouter();
    router.addCommandExecuter(executer);
    const subject = new ContextMenuCommand('item.HideColumn', 'caption', router, GridCellType.ColumnHeader);

    const result = subject.query();

    expect(result).toBe(true);
  });

  it('should delegate execute to command router and return result when handler is registered', () => {
    const executer = new TestCommandExecuter('item', TestCommandNames);
    const router = new CommandRouter();
    router.addCommandExecuter(executer);
    const subject = new ContextMenuCommand('item.HideColumn', 'caption', router, GridCellType.ColumnHeader);

    const result = subject.execute();

    expect(result).toBe(true);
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
