import { EstimateItemsExecuter } from  './EstimateItemsCommandExecuter';
import { SpreadsheetClipboard } from "../spreadsheet-clipboard";
import { ViewState } from "../spreadsheet/view/ViewState";

describe('EstimateItemsExecuter', () => {
    let subject: EstimateItemsExecuter;

    beforeEach(() => {
        subject = new EstimateItemsExecuter(new ViewState(undefined), new SpreadsheetClipboard());
    });

    it('should create', () => {
        expect(subject).toBeDefined();
    });

    it('InsertColumnLeft', () => {
        expect(subject.queryInsertColumnLeft(undefined)).toBeTruthy();
        expect(subject.executeInsertColumnLeft()).toBeTruthy();
    })
    it('InsertColumnRight', () => {
        expect(subject.queryInsertColumnRight(undefined)).toBeTruthy();
        expect(subject.executeInsertColumnRight()).toBeTruthy();
    })

    // TODO: More; may use EC spec to test those requiring columns
});