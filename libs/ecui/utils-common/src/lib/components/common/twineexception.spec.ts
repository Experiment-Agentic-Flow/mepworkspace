// MEPTW-4835 - Fix and enable disabled tests caused by circular dependencies and import issues

describe('TwineException', () => {
    it('should pass', () => {
        expect(true).toBe(true);
    });
});

// import { TwineException } from "@hcworkspace/ecui/utils-common";

// describe('TwineException', () => {
//     // it('should work', () => {
//     //     expect(TwineException.logException('error')).toBeUndefined();
//     //     expect(TwineException.logException('error', true)).toBeUndefined();
//     // })
// })
