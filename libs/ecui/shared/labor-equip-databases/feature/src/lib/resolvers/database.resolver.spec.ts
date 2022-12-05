import { fakeAsync, flush, TestBed } from "@angular/core/testing";
import { ActivatedRouteSnapshot, Router } from "@angular/router";
import { LabEqDbsFacade } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { EMPTY, Observable, of } from "rxjs";
import { DatabaseResolver } from "./database.resolver";
import { provideMockActions } from '@ngrx/effects/testing';
import * as LabEqActions from 'libs/ecui/shared/labor-equip-databases/data-access/src/lib/+state/labeqdb.actions';
import { hot } from 'jasmine-marbles';

describe('DatabaseResolver', () => {
    let subject: DatabaseResolver;
    let actions$: Observable<any> = <any>{};

    beforeEach(() => {
        const labEqDbsFacadeStub: LabEqDbsFacade = <any>{
            loadAllLabEqDbs() { },
            get databasesLoaded$() {
                return;
            },
            get databaseError$() {
                return;
            },
        };
        const routerStub: Router = <any>{ navigate() { }, getCurrentNavigation() { } };

        TestBed.configureTestingModule({
            providers: [
                DatabaseResolver,
                { provide: LabEqDbsFacade, useFactory: () => labEqDbsFacadeStub },
                { provide: Router, useFactory: () => routerStub },
                provideMockActions(() => actions$),
            ],
        });

        subject = TestBed.inject(DatabaseResolver);
    });

    it('should be created', () => {
        expect(subject).toBeTruthy();
    });

    it('should call loadAllLabEqDbs on resolve', fakeAsync(() => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const loadAllSpy = spyOn(facadeStub, 'loadAllLabEqDbs');
        const router = TestBed.inject(Router);
        spyOn(router, 'getCurrentNavigation').and.returnValue(<any>{});
        spyOnProperty(facadeStub, 'databasesLoaded$').and.returnValue(of(true));

        const route: ActivatedRouteSnapshot = <any>{};
        flush();
        subject.resolve(route, <any>{});
        expect(loadAllSpy).toHaveBeenCalled();
    }));

    it('should NOT perform any redirects when there is an error loading databaes ', () => {
        const loadError = LabEqActions.LabEqDbsLoadError({ error: Error('error') });
        actions$ = hot('a', { a: loadError });

        const facadeStub = TestBed.inject(LabEqDbsFacade);
        spyOn(facadeStub, 'loadAllLabEqDbs');
        spyOnProperty(facadeStub, 'databaseError$').and.returnValue(hot('a', { a: 'error' }));

        const route: ActivatedRouteSnapshot = <any>{};
        const expected$ = hot('#', null, loadError);
        expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    });

});

