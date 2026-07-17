import { TestBed } from '@angular/core/testing';
import { FindCommandExecuter } from './find-command-executer';
import { CommandState } from '@hcworkspace/ecui/ui-common';
import { ViewState } from '@hcworkspace/ecui/ui-common';
import { FindState, FindCommandNames, KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';

describe('FindCommandExecuter', () => {
  let findState: FindState;
  let executer: FindCommandExecuter;
  let currentRow: number;
  let currentColumn: number;

  beforeEach(() => {
    jest.resetAllMocks();
    currentRow = 0;
    currentColumn = 0;

    findState = new FindState(undefined);
    executer = new FindCommandExecuter(findState);
    findState.getCellTextAt = (r: number, c: number) => 'rowcol' + r + c;
    findState.getRowCount = () => 2;
    findState.getColumnCount = () => 2;
    findState.getFindStartAt = () => ({ rowIndex: currentRow, columnIndex: currentColumn });
    findState.textWasFound = (r: number, c: number) => {
      currentRow = r;
      currentColumn = c;
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [],
    }).compileComponents();
  });

  describe('instantiation', () => {
    it('should be created when constructed with a FindState', () => {
      expect(executer).toBeDefined();
      expect(executer.findState).toBe(findState);
    });
  });

  describe('executeFindNext', () => {
    it('should return true and navigate to the matched cell when text is found', () => {
      executer.findState.findLogic.setValueDirect('rowcol10');
      const found = executer.executeFindNext();
      expect(found).toBe(true);
      expect(currentRow).toBe(1);
      expect(currentColumn).toBe(0);
    });

    it('should return false when no matching text is found', () => {
      executer.findState.findLogic.setValueDirect('nope');
      const found = executer.executeFindNext();
      expect(found).toBe(false);
    });

    it('should set findIsExpanded to true when called while panel is closed', () => {
      executer.findState.findIsExpanded = false;
      executer.findState.findLogic.setValueDirect('rowcol10');
      executer.executeFindNext();
      expect(executer.findState.findIsExpanded).toBe(true);
    });
  });

  describe('executeFindPrevious', () => {
    it('should return true and navigate to the matched cell when text is found', () => {
      executer.findState.findLogic.setValueDirect('rowcol11');
      const found = executer.executeFindPrevious();
      expect(found).toBe(true);
      expect(currentRow).toBe(1);
      expect(currentColumn).toBe(1);
    });

    it('should return false when no matching text is found', () => {
      executer.findState.findLogic.setValueDirect('nope');
      const found = executer.executeFindPrevious();
      expect(found).toBe(false);
    });

    it('should set findIsExpanded to true when called while panel is closed', () => {
      executer.findState.findIsExpanded = false;
      executer.findState.findLogic.setValueDirect('rowcol11');
      executer.executeFindPrevious();
      expect(executer.findState.findIsExpanded).toBe(true);
    });
  });

  describe('executeToggleFind', () => {
    it('should set findIsExpanded to true and return true when panel was closed', () => {
      findState.findIsExpanded = false;
      const result = executer.executeToggleFind();
      expect(result).toBe(true);
      expect(findState.findIsExpanded).toBe(true);
    });

    it('should set findIsExpanded to false and return true when panel was open', () => {
      findState.findIsExpanded = true;
      const result = executer.executeToggleFind();
      expect(result).toBe(true);
      expect(findState.findIsExpanded).toBe(false);
    });
  });

  describe('queryToggleFind', () => {
    it('should return true and set isDisabled and isChecked on state when findIsExpanded is true', () => {
      findState.findIsExpanded = true;
      const state = new CommandState();
      const result = executer.queryToggleFind(state);
      expect(result).toBe(true);
      expect(state.isDisabled).toBe(false);
      expect(state.isChecked).toBe(true);
    });

    it('should return true and set isChecked to false on state when findIsExpanded is false', () => {
      findState.findIsExpanded = false;
      const state = new CommandState();
      const result = executer.queryToggleFind(state);
      expect(result).toBe(true);
      expect(state.isChecked).toBe(false);
    });

    it('should return true when state is undefined', () => {
      const result = executer.queryToggleFind(undefined);
      expect(result).toBe(true);
    });
  });

  describe('executeMatchCase', () => {
    it('should set matchCase to true and return true when matchCase was false', () => {
      findState.matchCase = false;
      const result = executer.executeMatchCase();
      expect(result).toBe(true);
      expect(findState.matchCase).toBe(true);
    });

    it('should set matchCase to false and return true when matchCase was true', () => {
      findState.matchCase = true;
      const result = executer.executeMatchCase();
      expect(result).toBe(true);
      expect(findState.matchCase).toBe(false);
    });
  });

  describe('queryMatchCase', () => {
    it('should return true and set isDisabled, isHidden, isChecked on state when panel is expanded and matchCase is true', () => {
      findState.matchCase = true;
      findState.findIsExpanded = true;
      const state = new CommandState();
      const result = executer.queryMatchCase(state);
      expect(result).toBe(true);
      expect(state.isDisabled).toBe(false);
      expect(state.isHidden).toBe(false);
      expect(state.isChecked).toBe(true);
    });

    it('should set isHidden to true on state when findIsExpanded is false', () => {
      findState.findIsExpanded = false;
      const state = new CommandState();
      executer.queryMatchCase(state);
      expect(state.isHidden).toBe(true);
    });

    it('should return true when state is undefined', () => {
      const result = executer.queryMatchCase(undefined);
      expect(result).toBe(true);
    });
  });

  describe('executeMatchWholeWord', () => {
    it('should set matchWholeWord to true and return true when matchWholeWord was false', () => {
      findState.matchWholeWord = false;
      const result = executer.executeMatchWholeWord();
      expect(result).toBe(true);
      expect(findState.matchWholeWord).toBe(true);
    });

    it('should set matchWholeWord to false and return true when matchWholeWord was true', () => {
      findState.matchWholeWord = true;
      const result = executer.executeMatchWholeWord();
      expect(result).toBe(true);
      expect(findState.matchWholeWord).toBe(false);
    });
  });

  describe('queryMatchWholeWord', () => {
    it('should return true and set isDisabled, isHidden, isChecked on state when panel is expanded and matchWholeWord is true', () => {
      findState.matchWholeWord = true;
      findState.findIsExpanded = true;
      const state = new CommandState();
      const result = executer.queryMatchWholeWord(state);
      expect(result).toBe(true);
      expect(state.isDisabled).toBe(false);
      expect(state.isHidden).toBe(false);
      expect(state.isChecked).toBe(true);
    });

    it('should return true when state is undefined', () => {
      const result = executer.queryMatchWholeWord(undefined);
      expect(result).toBe(true);
    });
  });

  describe('queryFindNext', () => {
    it('should return true and set isDisabled false and isHidden false when findIsExpanded is true', () => {
      findState.findIsExpanded = true;
      const state = new CommandState();
      const result = executer.queryFindNext(state);
      expect(result).toBe(true);
      expect(state.isDisabled).toBe(false);
      expect(state.isHidden).toBe(false);
    });

    it('should set isHidden to true on state when findIsExpanded is false', () => {
      findState.findIsExpanded = false;
      const state = new CommandState();
      executer.queryFindNext(state);
      expect(state.isHidden).toBe(true);
    });

    it('should return true when state is undefined', () => {
      const result = executer.queryFindNext(undefined);
      expect(result).toBe(true);
    });
  });

  describe('queryFindPrevious', () => {
    it('should return true and set isDisabled false and isHidden false when findIsExpanded is true', () => {
      findState.findIsExpanded = true;
      const state = new CommandState();
      const result = executer.queryFindPrevious(state);
      expect(result).toBe(true);
      expect(state.isDisabled).toBe(false);
      expect(state.isHidden).toBe(false);
    });

    it('should set isHidden to true on state when findIsExpanded is false', () => {
      findState.findIsExpanded = false;
      const state = new CommandState();
      executer.queryFindPrevious(state);
      expect(state.isHidden).toBe(true);
    });

    it('should return true when state is undefined', () => {
      const result = executer.queryFindPrevious(undefined);
      expect(result).toBe(true);
    });
  });

  describe('ViewState integration', () => {
    it('should populate getCellTextAt on findState when loadFindState is called', () => {
      const viewState = new ViewState();
      executer.findState.getCellTextAt = undefined;
      viewState.loadFindState(executer.findState);
      expect(executer.findState.getCellTextAt).toBeDefined();
    });

    it('should handle F3 and shift+Enter keyboard events without throwing when findTextOnKeyDown is called', () => {
      const viewState = new ViewState();
      viewState.loadFindState(executer.findState);
      executer.findState.findLogic.setValueDirect('rowcol10');

      expect(() => {
        executer.findState.findTextOnKeyDown({ key: KeyboardEventKey.F3 } as KeyboardEvent);
        executer.findState.findTextOnKeyDown({ key: KeyboardEventKey.Enter, shiftKey: true } as KeyboardEvent);
      }).not.toThrow();
    });

    it('should reflect isPressed state for toggle commands', () => {
      expect(executer.findState.isPressed(FindCommandNames.ToggleFind)).toBe(findState.findIsExpanded);
      expect(executer.findState.isPressed(FindCommandNames.MatchCase)).toBe(findState.matchCase);
      expect(executer.findState.isPressed(FindCommandNames.MatchWholeWord)).toBe(findState.matchWholeWord);
    });

    it('should execute find commands via executeFindCommand', () => {
      const viewState = new ViewState();
      viewState.loadFindState(executer.findState);

      executer.findState.executeFindCommand(FindCommandNames.ToggleFind);
      expect(findState.findIsExpanded).toBe(true);

      executer.findState.executeFindCommand(FindCommandNames.MatchCase);
      expect(findState.matchCase).toBe(true);

      executer.findState.executeFindCommand(FindCommandNames.MatchWholeWord);
      expect(findState.matchWholeWord).toBe(true);
    });
  });

  describe('FieldUtils.findTextIn', () => {
    it('should return true when search text is a substring of the cell text', () => {
      const found = FieldUtils.findTextIn('hello', 'hell', false, false);
      expect(found).toBe(true);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
