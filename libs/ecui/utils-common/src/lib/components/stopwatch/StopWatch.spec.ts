import { StopWatch } from './StopWatch';

describe(StopWatch.name, () => {
    it('should work', () => {
        const watch = new StopWatch();
        expect(watch).toBeDefined();

        watch.begin("Mark");
        StopWatch.log("message")
        watch.end();
    });
});