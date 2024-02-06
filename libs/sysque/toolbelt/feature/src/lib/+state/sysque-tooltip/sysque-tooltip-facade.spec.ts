import { BehaviorSubject } from 'rxjs';
import { SysqueTooltipFacade } from './sysque-tooltip-facade';

describe('SysqueTooltipFacade', () => {
    let facade: SysqueTooltipFacade;
    let localStorageServiceMock: any;

    beforeEach(() => {
        localStorageServiceMock = {
            localStorageUpdate$: new BehaviorSubject<string>('test'),
        };
        facade = new SysqueTooltipFacade(localStorageServiceMock);
    });

    it('should return the localStorageUpdate$ BehaviorSubject', () => {
        const result = facade.getLocalStorageUpdate();
        expect(result).toBe(localStorageServiceMock.localStorageUpdate$);
    });
});