import { TestBed } from '@angular/core/testing';
import { McaaFacade } from './mcaa.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { MemoizedSelector, Store } from '@ngrx/store';
import * as McaaActions from './mcaa.actions';
import { of, EMPTY } from 'rxjs';
import { mcaaQuery } from './mcaa.selectors';
import { McaaAuthDetails } from '../models/mcaa-auth-details.model';

describe('Mcaa Facade', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [McaaFacade, provideMockStore()]
        });
    });

    it('should be created', () => {
        const subject = TestBed.inject(McaaFacade);
        expect(subject).toBeTruthy();
    });

    describe('mcaaAuthDetails$', () => {
        it('should return the mcaa auth details', () => {
            const mockStore = TestBed.inject(Store);
            const mcaaAuthDetails = <McaaAuthDetails>{
                mcaaLinkDate: new Date(),
                mcaaToken: 'mcaaToken',
                mcaaTokenExpired: false
            }
            jest.spyOn(mockStore, 'select').mockImplementation((selector) => {
                if (selector === <unknown>mcaaQuery.getMcaaAuthDetails) {
                    return of(mcaaAuthDetails);
                }

                return EMPTY;
            });

            const subject = TestBed.inject(McaaFacade);

            const emits = [];
            subject.mcaaAuthDetails$.subscribe(result => emits.push(result));
            expect(emits[0]).toEqual(mcaaAuthDetails);
        });
    });

    describe('authenticateMcaaToken', () => {
        it('should dispatch an action to authenticate mcaa token', () => {
            const mockStore = TestBed.inject(Store);
            mockStore.dispatch = jest.fn().mockName('dispatch');
            const subject = TestBed.inject(McaaFacade);
            const mcaaAuthDetails = <McaaAuthDetails>{
                mcaaLinkDate: new Date(),
                mcaaToken: 'mcaaToken',
                mcaaTokenExpired: false
            }
            subject.mcaaAuthDetails$ = of({...mcaaAuthDetails, mcaaToken: 'existingMcaaToken'});

            subject.authenticateMcaaToken(mcaaAuthDetails, false);

            expect(mockStore.dispatch).toHaveBeenCalledWith(McaaActions.authenticateMcaaToken({
                mcaaAuthDetails,
                existingMcaaAuthDetails: {...mcaaAuthDetails, mcaaToken: 'existingMcaaToken'},
                isAtLogonCheck: false
            }));
        });
    });

    describe('clearMcaaToken', () => {
        it('should dispatch an action to clear mcaa token', () => {
            const mockStore = TestBed.inject(Store);
            mockStore.dispatch = jest.fn().mockName('dispatch');
            const subject = TestBed.inject(McaaFacade);

            subject.clearMcaaToken();

            expect(mockStore.dispatch).toHaveBeenCalledWith(McaaActions.clearMcaaToken());
        });
    });

});
