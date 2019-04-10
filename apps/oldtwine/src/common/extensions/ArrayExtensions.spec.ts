// import './ArrayExtensions';

// // Test suite/class
// describe("ArrayExtensions.ts tests", () => {
//     var subject: Array<number>;

//     // Setup
//     beforeEach(() => {
//         subject = [1, 3, 2];
//     });

//     // Test cases/methods
//     it("any() success", () => {
//         expect(subject.any(a => a == 3)).toBe(true);
//     });

//     it("any() failure", () => {
//         expect(subject.any(a => a == 0)).toBe(false);
//     });

//     it("any() failure on empty array", () => {
//         expect([].any(a => a == 3)).toBe(false);
//     });

//     it("clear() success and set length to 0", () => {
//         subject.clear();
//         expect(subject.length).toEqual(0);
//     });

//     it("mustFind() success finding a > 2", () => {
//         expect(subject.mustFind(a => a > 2)).toEqual(3);
//     });

//     it("mustFind() failure finding a < 1", () => {
//         // Must use ()=> for toThrowError
//         expect(() => subject.mustFind(a => a < 1)).toThrowError();
//     });

//     it("last() succcess", () => {
//         expect(subject.last()).toEqual(2);
//     });

//     it("last() succcess on empty array", () => {
//         subject.clear();
//         expect(subject.last()).toBeUndefined();
//     });

//     it("max() success", () => {
//         expect(subject.max()).toEqual(3);
//     });
// });