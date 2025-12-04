import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { CommandState, ViewColumnInfo, ViewState } from '@hcworkspace/ecui/ui-common';
import { SpreadsheetColumnCommandExecuter } from './spreadsheetcolumn-commandexecuter';

describe('SpreadsheetColumnCommandExecuter', () => {
    let subject: SpreadsheetColumnCommandExecuter;
    let viewState: ViewState;
    let selectedColumnIndexes: number[];
    let commandState: CommandState;

    beforeEach(() => {
        selectedColumnIndexes = [0];
        commandState = new CommandState(true,true,true);

        viewState = new ViewState();
        viewState.columns[0] = new ViewColumnInfo('','', DataType.Boolean);
        viewState.columns[1] = new ViewColumnInfo('','', DataType.Boolean);
        jest.spyOn(viewState, 'getSelectedColumnIndexes').mockReturnValue(selectedColumnIndexes);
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
        expect(subject.queryHideColumn(commandState)).toBeTruthy();
        expect(commandState.isDisabled).toBeFalsy();
        expect(subject.executeHideColumn()).toBeTruthy();
    })

    it('RemoveColumn', () => {
        expect(subject.queryRemoveColumn(undefined)).toBeTruthy();
        expect(subject.executeRemoveColumn()).toBeTruthy();
    })

    it('UnhideColumnRight', () => {
        expect(subject.executeUnhideColumnRight()).toBeTruthy();
        
        expect(subject.queryUnhideColumnRight(commandState)).toBeFalsy();
        expect(commandState.isDisabled).toBeTruthy();

        viewState.columns[1].hidden = true;
        expect(subject.queryUnhideColumnRight(undefined)).toBeTruthy();

        selectedColumnIndexes.clear();
        selectedColumnIndexes.push(1);  
        expect(subject.queryUnhideColumnRight(undefined)).toBeFalsy();

    })

    it('UnhideColumnLeft', () => {
        expect(subject.executeUnhideColumnLeft()).toBeTruthy();
        selectedColumnIndexes.clear();
        selectedColumnIndexes.push(1);
        expect(subject.queryUnhideColumnLeft(commandState)).toBeFalsy();
        expect(commandState.isDisabled).toBeTruthy();

        viewState.columns[0].hidden = true;
        expect(subject.queryUnhideColumnLeft(undefined)).toBeTruthy();

        selectedColumnIndexes.clear();
        selectedColumnIndexes.push(0);  
        expect(subject.queryUnhideColumnLeft(undefined)).toBeFalsy();
    })

    it('should cover else part', () => {
        selectedColumnIndexes.clear();
        selectedColumnIndexes.push(1);  
        expect(subject.executeEditColumnLabel()).toBeTruthy();
        expect(subject.executeEditColumnFormat()).toBeTruthy();
        expect(subject.executeInsertColumnLeft()).toBeTruthy();
        expect(subject.executeInsertColumnRight()).toBeTruthy();
        expect(subject.executeRemoveColumn()).toBeTruthy();
        expect(subject.executeUnhideColumnLeft()).toBeTruthy();
        expect(subject.executeUnhideColumnRight()).toBeTruthy();
        subject.executeSetFrozenColumn();
        expect(subject.executeClearFrozenColumn()).toBeDefined();
    })
});
