import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, ReplaySubject, of } from 'rxjs';
import * as ImportItemsActions from './import-items.actions';
import { ISignalRHub, signalrConnected } from 'ngrx-signalr-core';
import { ImportItemsService } from '../service/import-items.service';
import { IMPORT_ITEMS_SIGNALR_BASE_CONFIG } from '@hcworkspace/shared/estimating/item-library/tokens';
import { ImportItemsEffects, ngrxSignalr } from './import-items.effects';
import * as ImportItemsSelectors from './import-items.selectors';
import { ImportItemsStatus } from '../models/import-items-status.enum';
import { hot } from 'jasmine-marbles';

describe('ImportItemsEffects', () => {
  let actions$: ReplaySubject<any>;

  const importItemsSignalrBaseConfig = { hubName: 'importItems', url: 'test_url' };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const importItemsService = MockService(ImportItemsService, {
      uploadFile() {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        ImportItemsEffects,
        provideMockActions(() => actions$),
        provideMockStore({}),
        { provide: ImportItemsService, useFactory: () => importItemsService },
        { provide: IMPORT_ITEMS_SIGNALR_BASE_CONFIG, useFactory: () => importItemsSignalrBaseConfig },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('fileSelected$', () => {
    it('fileSelected should dispatch a createSignalRHub action', () => {
      jest.spyOn(ngrxSignalr, 'createSignalRHub');

      const subject = TestBed.inject(ImportItemsEffects);

      const groupId = 'groupId';
      const emits = [];
      subject.fileSelected$.subscribe((result) => emits.push(result));

      const expectedHubConnection = {
        url: `${importItemsSignalrBaseConfig.url}?groupId=${groupId}`,
        hubName: importItemsSignalrBaseConfig.hubName,
        automaticReconnect: true,
      };

      // Act
      actions$.next(ImportItemsActions.fileSelected({ id: groupId, file: new File([''], 'filename') }));

      // Assert
      expect(emits[0]).toEqual(ngrxSignalr.createSignalRHub(expectedHubConnection));
    });
  });

  describe('listenToPricingUpdateEvents$', () => {
    [
      {
        eventName: ImportItemsStatus.uploadFileInProgress,
        returnValue: '50',
        action: ImportItemsActions.uploadFileInProgress({ progressValue: '50' }),
      },
      {
        eventName: ImportItemsStatus.uploadFileCompleted,
        action: ImportItemsActions.uploadFileCompleted(),
      },
    ].forEach((input) => {
      it(`should start hub, handle ${input.eventName} event`, () => {
        const hub = {
          hubName: importItemsSignalrBaseConfig.hubName,
          url: importItemsSignalrBaseConfig.url,
        };
        const signalRHub: any = {
          on: jest.fn(),
        };
        signalRHub.on.mockImplementation((eventName) => {
          if (eventName === input.eventName) {
            return of(input.returnValue);
          }

          return EMPTY;
        });
        const switchMapHubToActionSpyOn = jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
        const subject = TestBed.inject(ImportItemsEffects);
        subject.listenToImportItemsEvents$.subscribe();

        actions$.next(ngrxSignalr.signalrHubUnstarted(hub));
        const emits = [];
        switchMapHubToActionSpyOn.mock.calls[0]
          [0]({ hub: signalRHub } as any)
          .subscribe((response) => emits.push(response));

        expect(emits[0]).toEqual(input.action);
      });
    });
  });

  describe('importItemsSignalRHubStarted$', () => {
    it('should start uploading file when import item signalr hub started', () => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, {
        id: 'id',
        file: new File([''], 'filename'),
        progressValue: 0,
      });

      const emits = [];
      subject.importItemsSignalRHubStarted$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(
        signalrConnected({
          url: `${importItemsSignalrBaseConfig.url}?groupId=id`,
        } as any)
      );

      // Assert
      expect(emits[0]).toEqual(ImportItemsActions.uploadFile());
    });
  });

  describe('uploadFile$', () => {
    it('should start upload file and return no action', () => {
      const importItemsService = TestBed.inject(ImportItemsService);
      jest.spyOn(importItemsService, 'uploadFile').mockReturnValue(of(true));

      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const id = 'id';
      const file = new File([''], 'filename');
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, { id, file, progressValue: 0 });

      const emits = [];
      subject.uploadFile$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(ImportItemsActions.uploadFile());

      // Assert
      expect(emits).toEqual([{ type: 'NO_ACTION' }]);
      expect(importItemsService.uploadFile).toHaveBeenCalledWith(id, file);
    });
  });

  describe('fileUploadCancelled$', () => {
    it('fileUploadCancelled should dispatch a stopSignalRHub action', () => {
      jest.spyOn(ngrxSignalr, 'stopSignalRHub');

      const subject = TestBed.inject(ImportItemsEffects);

      const groupId = 'groupId';
      const emits = [];
      subject.fileUploadCancelled$.subscribe((result) => emits.push(result));

      const expectedHubConnection = {
        url: `${importItemsSignalrBaseConfig.url}?groupId=${groupId}`,
        hubName: importItemsSignalrBaseConfig.hubName,
      };

      // Act
      actions$.next(
        ImportItemsActions.fileUploadCancelled({
          file: { id: groupId, file: new File([''], 'filename'), progressValue: 0 },
        })
      );

      // Assert
      expect(emits[0]).toEqual(ngrxSignalr.stopSignalRHub(expectedHubConnection));
    });
  });
});
