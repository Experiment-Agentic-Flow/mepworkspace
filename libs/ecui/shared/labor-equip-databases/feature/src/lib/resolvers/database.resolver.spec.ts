import { fakeAsync, flush, TestBed } from "@angular/core/testing";
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoHelper } from "libs/ecui/utils-common/src/lib/test/transloco-helper";
import { ActivatedRouteSnapshot, Router } from "@angular/router";
import { LabEqDbsFacade, LabEqRateTableDto, LabEqRateTableMemberDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import {  Observable, of } from "rxjs";
import { DatabaseResolver } from "./database.resolver";
import { provideMockActions } from '@ngrx/effects/testing';
import * as LabEqActions from 'libs/ecui/shared/labor-equip-databases/data-access/src/lib/+state/labeqdb.actions';
import { hot } from 'jasmine-marbles';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';

describe('DatabaseResolver', () => {
    let subject: DatabaseResolver;
    let actions$: Observable<any> = <any>{};
    let mepToastService: MepToastService;
    beforeEach(() => {
        const labEqDbsFacadeStub: LabEqDbsFacade = <any>{
            loadAllLabEqDbs() { },
            get databasesLoaded$() {
                return;
            },
            get databaseError$() {
                return;
            },

            get allDatabases$() {
              return of([]);
            },
            get allTrades$() {
              return of([]);
            },
            get allRateTables$() {
              return of([]);
            },
            get allRateTableMembers$() {
              return of([]);
            },
      
            setSelectedDbId(id: string) {},
            setSelectedRateTableId(id: string) {},
            loadAllRateTableMembers(rateTableId: string) {},
            updateRateTable(table: LabEqRateTableDto) {},
            updateRateTableMember(member: LabEqRateTableMemberDto) {}  
        };
        const routerStub: Router = <any>{ navigate() { }, getCurrentNavigation() { } };
        mepToastService = MockService(MepToastService);

        TestBed.configureTestingModule({
            providers: [
                DatabaseResolver,
                { provide: LabEqDbsFacade, useFactory: () => labEqDbsFacadeStub },
                { provide: Router, useFactory: () => routerStub },
                        TranslocoHelper.provide(),                
                provideMockActions(() => actions$),
                { provide: MepToastService, useValue: mepToastService },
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

