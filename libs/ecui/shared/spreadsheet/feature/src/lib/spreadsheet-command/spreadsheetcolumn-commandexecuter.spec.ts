import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { CommandState, ViewColumnInfo, ViewState } from '@hcworkspace/ecui/ui-common';
import { SpreadsheetColumnCommandExecuter } from './spreadsheetcolumn-commandexecuter';

describe('SpreadsheetColumnCommandExecuter', () => {
    let subject: SpreadsheetColumnCommandExecuter;
    let viewState: ViewState;

    beforeEach(() => {
        viewState = new ViewState();
        viewState.columns[0] = new ViewColumnInfo('','', DataType.Boolean);
        viewState.columns[0].hidden = true;
        viewState.columns[1] = new ViewColumnInfo('','', DataType.Boolean);
        subject = new SpreadsheetColumnCommandExecuter(viewState, undefined);
    });

    it('should create', () => {
        expect(subject).toBeDefined();
    });

    it('EditColumnLabel', () => {
        expect(subject.queryEditColumnLabel(undefined)).toBeTruthy();
        expect(subject.executeEditColumnLabel()).toBeTruthy();
    })

    it('EditColumnFormat', () => {
        expect(subject.queryEditColumnFormat(undefined)).toBeTruthy();
        expect(subject.executeEditColumnFormat()).toBeTruthy();
    })

    it('InsertColumnLeft', () => {
        expect(subject.queryInsertColumnLeft(undefined)).toBeTruthy();
        expect(subject.executeInsertColumnLeft()).toBeTruthy();
    })
    it('InsertColumnRight', () => {
        expect(subject.queryInsertColumnRight(undefined)).toBeTruthy();
        expect(subject.executeInsertColumnRight()).toBeTruthy();
    })

    it('HideColumn', () => {
        expect(subject.queryHideColumn(undefined)).toBeFalsy();
        expect(subject.executeHideColumn()).toBeTruthy();
        expect(subject.queryHideColumn(new CommandState(false,true,false))).toBeFalsy();
    })

    it('RemoveColumn', () => {
        expect(subject.queryRemoveColumn(undefined)).toBeFalsy();
        expect(subject.executeRemoveColumn()).toBeTruthy();
        expect(subject.queryRemoveColumn(new CommandState(false,true,false))).toBeFalsy();
    })

    it('UnhideColumnRight', () => {
        expect(subject.queryUnhideColumnRight(undefined)).toBeFalsy();
        expect(subject.executeUnhideColumnRight()).toBeTruthy();
        expect(subject.queryUnhideColumnRight(undefined, -2)).toBeFalsy();
        expect(subject.queryUnhideColumnRight(undefined, -1)).toBeTruthy();
    })

    it('UnhideColumnLeft', () => {
        expect(subject.queryUnhideColumnLeft(undefined)).toBeFalsy();
        expect(subject.executeUnhideColumnLeft()).toBeTruthy();
        expect(subject.queryUnhideColumnLeft(undefined, 0)).toBeFalsy();
        expect(subject.queryUnhideColumnLeft(undefined, 1)).toBeTruthy();
    })

    it('should cover else part', () => {
        expect(subject.executeEditColumnLabel(1)).toBeTruthy();
        expect(subject.executeEditColumnFormat(1)).toBeTruthy();
        expect(subject.executeInsertColumnLeft(1)).toBeTruthy();
        expect(subject.executeInsertColumnRight(1)).toBeTruthy();
        expect(subject.executeRemoveColumn(1)).toBeTruthy();
        expect(subject.executeUnhideColumnLeft(1)).toBeTruthy();
        expect(subject.executeUnhideColumnRight(1)).toBeTruthy();
        subject.executeSetFrozenColumn(1);
        expect(subject.executeClearFrozenColumn(1)).toBeDefined();
    })
});
