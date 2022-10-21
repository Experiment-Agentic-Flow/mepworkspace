import { TestBed } from '@angular/core/testing';
import { FindCommandExecuter } from "./find-command-executer";
import { CommandState } from "../../ui-commands/services/command-router";
import { SnackbarService } from "../../snackbar/snackbar.service";
import { ViewState } from "../view/view-state";
import { FindState, FindCommandNames } from "@hcworkspace/ecui/ui-common";

describe('FindCommandExecuter', () => {
  let findState: FindState;
  let executer: FindCommandExecuter;
  let currentRow: number = 0;
  let currentColumn = 0;

  beforeEach(() => {
    findState = new FindState();
    executer = new FindCommandExecuter(findState, undefined, undefined);
    findState.getCellTextAt = (r: number, c: number) => { return "rowcol" + r + c}
    findState.getRowCount = () => { return 2};
    findState.getColumnCount = () => { return 2};
    findState.getFindStartAt = () => { return {rowIndex: currentRow, columnIndex: currentColumn}};
    findState.textWasFoundAt = (r: number, c: number) => { currentRow = r; currentColumn = c; };

    // const snackBarServiceStub = <any>{
    //   show() {},
    //   clearEntry() {},
    // };

    // TestBed.configureTestingModule({
    //   providers: [
    //     { provide: SnackbarService, useFactory: () => snackBarServiceStub }
    //   ]
    // }).compileComponents();
  });

  it('should be created', () => {
    expect(executer).toBeDefined();

    // call the initial functions
    findState = new FindState();
    executer = new FindCommandExecuter(findState, undefined, undefined);
    let rowCount = executer.findState.getRowCount();
    executer.findState.getColumnCount();
    executer.findState.getFindStartAt();
    executer.findState.textWasFoundAt(0, 0);
    executer.findState.getCellTextAt(0, 0);
    executer.findState.getCellTextAt(0, 0);
    executer.findState.executeCommand("");
    executer.findState.findTextEscaped();
    expect(rowCount).toBe(0);
     
  });

  it('should toggle', () => {
    const state =  new CommandState();

    executer.queryFindNext(undefined);
    executer.queryFindNext(state);
    executer.queryFindPrevious(undefined);
    executer.queryFindPrevious(state);

    executer.queryFind(undefined);
    executer.queryFind(state);
    executer.executeFind();
    expect(findState.findIsExpanded).toBe(true);

    executer.queryFindMatchCase(undefined);
    executer.queryFindMatchCase(state);
    executer.executeFindMatchCase();
    expect(findState.findMatchCase).toBe(true);

    executer.queryFindMatchWholeWord(state);
    executer.queryFindMatchWholeWord(undefined);
    executer.executeFindMatchWholeWord();
    expect(findState.findMatchWholeWord).toBe(true);
  });

  it('should loadFindState with ViewState', () => {
    let viewState = new ViewState();
    executer.findState.getCellTextAt = undefined;
    viewState.loadFindState(executer.findState);
    expect(executer.findState.getCellTextAt).toBeDefined();
  });
    
  it('should findTextIn', () => {
    let found = executer.findState.findTextIn("hello", "hell", false, false);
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

  it('should loadFromViewState etc', () => {
    let viewState = new ViewState();
    executer.findState.getCellTextAt = undefined;
    viewState.loadFindState(executer.findState);
    expect(executer.findState.getCellTextAt).toBeDefined();

    executer.findState.isPressed(FindCommandNames.Find);
    executer.findState.isPressed(FindCommandNames.FindMatchCase);
    executer.findState.isPressed(FindCommandNames.FindMatchWholeWord);
    executer.findState.isDisabled(FindCommandNames.FindNext);
    executer.findState.isDisabled(FindCommandNames.FindPrevious);

    executer.findState.executeFindCommand(FindCommandNames.Find);
    executer.findState.executeFindCommand(FindCommandNames.FindMatchCase);
    executer.findState.executeFindCommand(FindCommandNames.FindMatchWholeWord);
    executer.findState.executeFindCommand(FindCommandNames.FindNext);
    executer.findState.executeFindCommand(FindCommandNames.FindPrevious);

    executer.findState.textWasFoundAt(0, 0);
    executer.findState.isRowVisible (0);
    executer.findState.isColumnVisible (0);
    executer.findState.getCellTextAt (0, 0);

    executer.findState.findTextOnKeyUp({ key: "F3"} as KeyboardEvent);
    executer.findState.findTextOnKeyUp({ key: "Enter", shiftKey: true} as KeyboardEvent);
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
