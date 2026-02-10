import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of, throwError } from 'rxjs';
import * as DataAccessActions from './actions';
import { DataAccessEffects } from './effects';
import { DataAccessService } from './service';

describe('DataAccessEffects', () => {
  let actions$: Observable<Action>;
  let effects: DataAccessEffects;
  let dataAccessService: jest.Mocked<DataAccessService>;

  beforeEach(() => {
    const dataAccessServiceMock = {
      getPicklists: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        DataAccessEffects,
        provideMockActions(() => actions$),
        { provide: DataAccessService, useValue: dataAccessServiceMock },
      ],
    });

    effects = TestBed.inject(DataAccessEffects);
    dataAccessService = TestBed.inject(DataAccessService) as jest.Mocked<DataAccessService>;
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('getPicklists$', () => {
    it('should return getPicklistsSuccess action on success', (done) => {
      const mockListNames = ['status', 'priority'];
      const mockLists = [
        {
          listName: 'status',
          list: [
            { key: '1', value: 'Active' },
            { key: '2', value: 'Inactive' },
          ],
        },
        {
          listName: 'priority',
          list: [
            { key: 'high', value: 'High' },
            { key: 'medium', value: 'Medium' },
            { key: 'low', value: 'Low' },
          ],
        },
      ];

      dataAccessService.getPicklists.mockReturnValue(of(mockLists));
      actions$ = of(DataAccessActions.getPicklists({ listNames: mockListNames }));

      effects.getPicklists$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.getPicklistsSuccess({ lists: mockLists }));
        expect(dataAccessService.getPicklists).toHaveBeenCalledWith(mockListNames);
        done();
      });
    });

    it('should return getPicklistsFailure action on error', (done) => {
      const mockListNames = ['status', 'priority'];
      const mockError = { message: 'Failed to fetch picklists' };

      dataAccessService.getPicklists.mockReturnValue(throwError(() => mockError));
      actions$ = of(DataAccessActions.getPicklists({ listNames: mockListNames }));

      effects.getPicklists$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.getPicklistsFailure({ error: mockError }));
        expect(dataAccessService.getPicklists).toHaveBeenCalledWith(mockListNames);
        done();
      });
    });
  });
});
