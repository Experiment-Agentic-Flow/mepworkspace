import { TwineException } from "@hcworkspace/ecui/utils-common";

describe('TwineException', () => {
    it('should work', () => {
        expect(TwineException.logException('error')).toBeUndefined();
        expect(TwineException.logException('error', true)).toBeUndefined();
    })
})
