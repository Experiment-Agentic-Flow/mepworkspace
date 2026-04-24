import { TwineException } from './twineexception';

describe('TwineException', () => {
    describe('logException', () => {
        it('should return undefined when logging an exception', () => { // COVERAGE_ONLY
            expect(TwineException.logException('error')).toBeUndefined();
            expect(TwineException.logException('error', true)).toBeUndefined();
            TwineException.environment_env = "dev";
            expect(TwineException.logException('error',true)).toBeUndefined();
        });
    });
});
