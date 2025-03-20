import { TwineException } from './twineexception';

describe('TwineException', () => {
    it('should work', () => {
        expect(TwineException.logException('error')).toBeUndefined();
        expect(TwineException.logException('error', true)).toBeUndefined();
        TwineException .environment_env = "dev";
        expect(TwineException.logException('error',true)).toBeUndefined();
    })
})
