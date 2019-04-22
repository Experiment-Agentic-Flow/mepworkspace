// Statusbar unit test described using Jasmine
// ED: I don't think this is needed anymore.  Not sure though so just commented out.
///// <reference path="../../../../../node_modules/@types/jasmine/index.d.ts" />

// import { StatusBarEntry } from "./StatusBarEntry";
// import { StatusBar } from "./StatusBar";
// import { StatusBarMessages } from '../Messages';

// describe('StatusBar tests', () => {
//     var subject: StatusBar;

//     beforeEach(() => {
//         subject = new StatusBar();
//     });

//     it('getStatusBarEntries() should return 6 entries', () => {
//         expect(StatusBar.getStatusBarEntries().length).toEqual(6);
//     });

//     it('New StatusBar should have empty data', () => {
//         const data = subject.data;
//         expect(data !== undefined).toBe(true);
//         expect(data.length).toEqual(0);
//     });

//     it('Should insert 1 entry', () => {
//         const entries = StatusBar.getStatusBarEntries();
//         const m1 = createMessage("0", entries[0]);

//         subject.insertStatusEntry(m1);
//         expect(subject.data.length).toEqual(1);
//         expect(subject.data.any(e => e.fieldName == m1.content.fieldName)).toBe(true);
//     });

//     it('Should insert 2 different entries', () => {
//         const entries = StatusBar.getStatusBarEntries();
//         const m1 = createMessage("0", entries[0]);
//         const m2 = createMessage("1", entries[1]);

//         subject.insertStatusEntry(m1);
//         expect(subject.data.length).toEqual(1);

//         subject.insertStatusEntry(m2);
//         expect(subject.data.length).toEqual(2);
//         expect(subject.data.any(e => e.fieldName == m2.content.fieldName)).toBe(true);
//     });

//     it('Should insert 2 same entries', () => {
//         const entries = StatusBar.getStatusBarEntries();
//         const m1 = createMessage("0", entries[0]);

//         subject.insertStatusEntry(m1);
//         expect(subject.data.length).toEqual(1);

//         subject.insertStatusEntry(m1);
//         expect(subject.data.length).toEqual(1);
//     });

//     it('Should remove entry', () => {
//         const entries = StatusBar.getStatusBarEntries();
//         const m1 = createMessage("0", entries[0]);
//         const m2 = createMessage("1", entries[1]);

//         subject.insertStatusEntry(m1);
//         expect(subject.data.length).toEqual(1);

//         subject.insertStatusEntry(m2);
//         expect(subject.data.length).toEqual(2);

//         subject.removeStatusEntry(m1);
//         expect(subject.data.length).toEqual(1);
//         expect(subject.data.any(e => e.fieldName == m1.content.fieldName)).toBe(false);
//     });
    
//     it("Should update entry", () => {
//         const entries = StatusBar.getStatusBarEntries();
//         var entry = entries[0];
//         const m1 = createMessage("0", entry);

//         subject.insertStatusEntry(m1);
//         const newValue = "Estimate Total";
//         subject.setEntryValue(entry, newValue);
//         expect(entry.value).toEqual(newValue);
//     });

//     // Helpers
//     function createMessage(id: string, entry: StatusBarEntry) {
//         return {
//             id: id,
//             type: StatusBarMessages.insertStatusEntry,
//             content: {
//                 entry: entry,
//                 fieldName: entry.fieldName
//             }
//         };
//     }
// });
