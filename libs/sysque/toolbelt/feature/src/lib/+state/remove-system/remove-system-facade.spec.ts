import { RemoveSystemFacade } from './remove-system-facade';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { selectSystemInfo } from '../tool-belt.selector';
import { UpdateSystemInfoSuccess } from '../toolbelt.actions';

describe('RemoveSystemFacade', () => {
    let facade: RemoveSystemFacade;
    let messageHandler: DotNetRequestMessageService;
    let localStorageService: LocalStorageService;
    let store: Store;
    messageHandler = {} as DotNetRequestMessageService;
    messageHandler.sendRequest = jest.fn().mockReturnValue(of('response'));

    beforeEach(() => {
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
                    useClass: LocalStorageService,
                }
            ],
        });

        facade = new RemoveSystemFacade(messageHandler, localStorageService, store);
    });

    it('should resize window', () => {
        const height = 500;
        const sendRequestSpy = jest.spyOn(messageHandler, "sendRequest");
        facade.windowResize(height);
        expect(sendRequestSpy).toHaveBeenCalledWith('ChangeHeight', [height]);
    });

    it('should get localStorageUpdate$ when getLocalStorageUpdate is called', (done) => {
        const localStorageUpdate = 'test';

        facade.getLocalStorageUpdate().subscribe((result) => {
            expect(result).toEqual(localStorageUpdate);
            done();
        });
    });

    it('should get a localStorage item when getLocalStorageItem is called', () => {
        const key = 'testKey';
        const value = 'testValue';

        const result = facade.getLocalStorageItem(key);

        expect(result).toEqual(value);
    });

    it('should update system info', () => {
        const systemName = 'test1';
        const systemInfo: any[] = ['name', 'type', 'id', 'inVisibility'];
        const updatedSystemInfo: SystemInfo[] = [{
            name: systemInfo[0],
            type: systemInfo[1],
            id: systemInfo[2],
            inVisibility: systemInfo[3]
        }];
        const selectSpy = jest.spyOn(store, 'select').mockReturnValue(of(systemInfo));
        const dispatchSpy = jest.spyOn(store, 'dispatch');

        facade.updateSystemInfo(systemName);

        expect(selectSpy).toHaveBeenCalledWith(selectSystemInfo);
        expect(dispatchSpy).toHaveBeenCalledWith(UpdateSystemInfoSuccess({ systemInfo: updatedSystemInfo }));
    });
});