// // TODO: For some reaons Jasmine uses the wrong path when loading this file.  Need to figure out why.
// import { SelectionCellRange } from './SelectionCellRange';

// describe("SelectionCellRange tests", () => {

//     let column1 = 1;
//     let column2 = 2;
//     let columnUnset: number = SelectionCellRange.UnsetValue;
//     let numberOfColumns = 3;let row1 = 1;
//     let row2 = 2;
//     let rowUnset: number = SelectionCellRange.UnsetValue;
//     let numberOfRows = 3;

//     it("SelectionCellRange.createCellSelection success", () => {

//         const result = SelectionCellRange.createCellSelection(row1, column1, row2, column2);
//         expect(result.row1).toEqual(row1);
//         expect(result.row2).toEqual(row2);
//         expect(result.column1).toEqual(column1);
//         expect(result.column2).toEqual(column2);
//     });

//     it("SelectionCellRange.createRowSelection success", () => {

//         const result = SelectionCellRange.createRowSelection(row1, row2);
//         expect(result.row1).toEqual(row1);
//         expect(result.row2).toEqual(row2);
//         expect(result.column1).toEqual(columnUnset);
//         expect(result.column2).toEqual(columnUnset);
//     });

//     it("SelectionCellRange.createColumnSelection success", () => {

//         const result = SelectionCellRange.createColumnSelection(column1, column2);
//         expect(result.column1).toEqual(column1);
//         expect(result.column2).toEqual(column2);
//         expect(result.row1).toEqual(rowUnset);
//         expect(result.row2).toEqual(rowUnset);
//     });
// });