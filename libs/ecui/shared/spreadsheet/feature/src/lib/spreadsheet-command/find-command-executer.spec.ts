import { TestBed } from '@angular/core/testing';
import { FindCommandExecuter } from "./find-command-executer";
import { CommandState } from '@hcworkspace/ecui/ui-common';
import { ViewState } from '@hcworkspace/ecui/ui-common';
import { FindState, FindCommandNames, KeyboardEventKey } from "@hcworkspace/ecui/ui-common";
import { FieldUtils } from "@hcworkspace/ecui/utils-common";

describe('FindCommandExecuter', () => {
  let findState: FindState;
  let executer: FindCommandExecuter;
  let currentRow: number = 0;
  let currentColumn = 0;

  beforeEach(() => {
    findState = new FindState(undefined);
    executer = new FindCommandExecuter(findState);
    findState.getCellTextAt = (r: number, c: number) => {
      return "rowcol" + r + c
    }
    findState.getRowCount = () => {
      return 2
    };
    findState.getColumnCount = () => {
      return 2
    };
    findState.getFindStartAt = () => {
      return {rowIndex: currentRow, columnIndex: currentColumn}
    };
    findState.textWasFound = (r: number, c: number) => {
      currentRow = r; currentColumn = c;
    };

    const snackBarServiceStub = <any>{
      show() {},
      clearEntry() {},
    };

    // const translocoServiceStub: TranslocoService = <any>{
    //   translate() { return ""},
    // };

    TestBed.configureTestingModule({
      imports: [
      //
      // TranslocoTestingModule.forRoot({
      //   langs: { en: {} },
      //   translocoConfig: {
      //     availableLangs: ['en'],
      //      defaultLang: 'en',
      //   }
      // }),
      // TranslocoLocaleModule,
      ],
      providers: [
        // { provide: TranslocoService, useFactory: () => translocoServiceStub },
        //     { provide: SnackbarService, useFactory: () => snackBarServiceStub }
      ]
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should be created', () => {
      expect(executer).toBeDefined();

      // call the initial functions
      executer = new FindCommandExecuter(findState);
      let rowCount = executer.findState.getRowCount();
      executer.findState.getColumnCount();
      executer.findState.getFindStartAt();
      executer.findState.textWasFound(0, 0);
      executer.findState.getCellTextAt(0, 0);
      executer.findState.getCellTextAt(0, 0);
      executer.findState.executeCommand("");
      executer.findState.findTextInputEscaped();
      expect(rowCount).toBe(2);
    });
  });

  describe('executeFindNext', () => {
    it('should findNext', () => {
      executer.findState.findLogic.setValueDirect("rowcol10")
      let found = executer.executeFindNext();
      expect(found).toBe(true);
      expect(currentRow).toBe(1);
      expect(currentColumn).toBe(0);

      executer.findState.findLogic.setValueDirect("nope")
      found = executer.executeFindNext();
      expect(found).toBe(false);

    });
  });

  describe('executeFindPrevious', () => {
    it('should findPrev', () => {
      executer.findState.findLogic.setValueDirect("rowcol11")
      let found = executer.executeFindPrevious();
      expect(found).toBe(true);
      expect(currentRow).toBe(1);
      expect(currentColumn).toBe(1);

      executer.findState.findLogic.setValueDirect("nope")
      found = executer.executeFindPrevious();
      expect(found).toBe(false);

    });
  });

  describe('general', () => {
    it('should toggle', () => {
      const state = new CommandState();

      executer.queryFindNext(undefined);
      executer.queryFindNext(state);
      executer.queryFindPrevious(undefined);
      executer.queryFindPrevious(state);

      executer.queryToggleFind(undefined);
      executer.queryToggleFind(state);
      executer.executeToggleFind();
      expect(findState.findIsExpanded).toBe(true);

      executer.queryMatchCase(undefined);
      executer.queryMatchCase(state);
      executer.executeMatchCase();
      expect(findState.matchCase).toBe(true);

      executer.queryMatchWholeWord(state);
      executer.queryMatchWholeWord(undefined);
      executer.executeMatchWholeWord();
      expect(findState.matchWholeWord).toBe(true);
    });

    it('should loadFindState with ViewState', () => {
      let viewState = new ViewState();
      executer.findState.getCellTextAt = undefined;
      viewState.loadFindState(executer.findState);
      expect(executer.findState.getCellTextAt).toBeDefined();
    });

    it('should findTextIn', () => {
      let found = FieldUtils.findTextIn("hello", "hell", false, false);
      expect(found).toBe(true);

      // moved to FieldUtils spec file
      // found = executer.findTextIn("hello", "hell", false, true);
      // expect(found).toBe(false);

      // found = executer.findTextIn("hell o", "hell", false, true);
      // expect(found).toBe(true);

      // found = executer.findTextIn("hello", "Hell", true, false);
      // expect(found).toBe(false);

      //executer.resultSnackbar(false);
      //executer.resultSnackbar(true);
    });

    it('should loadFromViewState etc', () => {
      let viewState = new ViewState();
      executer.findState.getCellTextAt = undefined;
      viewState.loadFindState(executer.findState);
      expect(executer.findState.getCellTextAt).toBeDefined();

      executer.findState.isPressed(FindCommandNames.ToggleFind);
      executer.findState.isPressed(FindCommandNames.MatchCase);
      executer.findState.isPressed(FindCommandNames.MatchWholeWord);
      //executer.findState.isDisabled(FindCommandNames.FindNext);
      //executer.findState.isDisabled(FindCommandNames.FindPrevious);

      executer.findState.executeFindCommand(FindCommandNames.ToggleFind);
      executer.findState.executeFindCommand(FindCommandNames.MatchCase);
      executer.findState.executeFindCommand(FindCommandNames.MatchWholeWord);
      executer.findState.executeFindCommand(FindCommandNames.FindNext);
      executer.findState.executeFindCommand(FindCommandNames.FindPrevious);

      executer.findState.textWasFound(0, 0);
      executer.findState.isRowVisible (0);
      executer.findState.isColumnVisible (0);
      executer.findState.getCellTextAt (0, 0);

      executer.findState.findTextOnKeyDown({ key: KeyboardEventKey.F3} as KeyboardEvent);
      executer.findState.findTextOnKeyDown({ key: KeyboardEventKey.Enter, shiftKey: true} as KeyboardEvent);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
