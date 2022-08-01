import { TestBed } from '@angular/core/testing';
import { FindCommandExecuter, FindState } from "./find-command-executer";
import { ViewState } from "../view/view-state";
import { CommandState } from "../../ui-commands/services/command-router";
import { SnackbarService } from "../../snackbar/snackbar.service";

fdescribe('FindCommandExecuter', () => {
  let findState: FindState;
  let viewState: ViewState;

  beforeEach(() => {
    findState = new FindState();
    viewState = new ViewState();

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
    const executer = new FindCommandExecuter(findState, viewState, undefined, undefined);
    expect(executer).toBeDefined();
  });

  it('should toggle', () => {
    const executer = new FindCommandExecuter(findState, viewState, undefined, undefined);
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

  it('should findTextIn', () => {
    //const snackbarService = TestBed.inject(SnackbarService);
    const executer = new FindCommandExecuter(findState, viewState, undefined, undefined);
    let found = executer.findTextIn("hello", "hell", false, false);
    expect(found).toBe(true);

    found = executer.findTextIn("hello", "hell", false, true);
    expect(found).toBe(false);

    found = executer.findTextIn("hell o", "hell", false, true);
    expect(found).toBe(true);

    found = executer.findTextIn("hello", "Hell", true, false);
    expect(found).toBe(false);

    //executer.resultSnackbar(false);
    //executer.resultSnackbar(true);
  });

    // TODO: more UTs

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
