import { RemoveSystemFacade } from './remove-system-facade';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { BackendService } from '../../../../../../../sysque/toolbelt/utils/src';

describe('RemoveSystemFacade', () => {
    let facade: RemoveSystemFacade;
    let messageHandler: DotNetRequestMessageService;
    let localStorageService: LocalStorageService;
    let store: Store;
    localStorageService = {} as LocalStorageService;
    localStorageService.getStorage = jest.fn().mockReturnValue('test');
    let backendService: BackendService;
    backendService = {} as BackendService;
    backendService.onShowWindow = jest.fn();
    messageHandler = {} as DotNetRequestMessageService;
    messageHandler.sendRequest = jest.fn().mockReturnValue(of('response'));
    facade = {} as RemoveSystemFacade;
    facade.getLocalStorageItem = jest.fn().mockReturnValue('test');
    facade.updateSystemInfo = jest.fn();
    facade.closeWindow = jest.fn().mockReturnValue(of(true));
    facade.removeSystem = jest.fn().mockReturnValue(of('test'));
    store = {} as Store;
    store.select = jest.fn().mockReturnValue(of(['test']));
    store.dispatch = jest.fn();

    beforeEach(() => {
        localStorage.getStorage = jest.fn().mockReturnValue('test');
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                RemoveSystemFacade,
                {
                    provide: DotNetRequestMessageService,
                    useValue: messageHandler,
                },
                {
                    provide: LocalStorageService,
                    useClass: localStorageService,
                },
                {
                    provide: BackendService,
                    useClass: backendService,
                }
            ],
        });

        facade = new RemoveSystemFacade(messageHandler, localStorageService, store, backendService);
    });

    it('should resize window', () => {
        const height = 500;
        const sendRequestSpy = jest.spyOn(messageHandler, "sendRequest");
        facade.windowResize(height);
        expect(sendRequestSpy).toHaveBeenCalledWith('ChangeHeight', [height]);
    });

    it('should update system info', () => {
        const systemName = 'testSystem';
        const data: SystemInfo[] = [
            {
                name: 'test1',
                type: 'test2',
                id: '1',
                inVisibility: 'test3',
            },
            {
                name: 'test3',
                type: 'test2',
                id: '2',
                inVisibility: 'test3',
            },
        ];
        const dispatch = jest.spyOn(store, 'dispatch');
        facade.updateSystemInfo(systemName);
        expect(dispatch).toHaveBeenCalled();
    });

    it('should get a localStorage item when getLocalStorageItem is called', () => {
        const key = 'testKey';
        const value = 'test';

        const result = facade.getLocalStorageItem(key);
        expect(result).toEqual(value);
    });

    it('should close window', () => {
        const sendRequestSpy = jest.spyOn(messageHandler, 'sendRequest');
        facade.closeWindow();
        expect(sendRequestSpy).toHaveBeenCalledWith('OnCloseWindow');
    });

    it('should remove system', (done) => {
        const nameOfRequest = 'RemoveSystem';
        const systemName = 'testSystem';
        const sendRequestSpy = jest.spyOn(messageHandler, 'sendRequest').mockReturnValue(of(true));

        facade.removeSystem(nameOfRequest, systemName).subscribe((result) => {
            expect(sendRequestSpy).toHaveBeenCalledWith(nameOfRequest, [systemName]);
            expect(result).toBe(true);
            done();
        });
    });

    it('should dispatch show window when is called', () => {
        const spy = jest.spyOn(backendService, 'onShowWindow');
        facade.showWindow();
        expect(spy).toHaveBeenCalled();
    });
});