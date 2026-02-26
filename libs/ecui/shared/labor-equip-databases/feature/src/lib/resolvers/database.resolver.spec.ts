import { fakeAsync, flush, TestBed } from "@angular/core/testing";
import { ActivatedRouteSnapshot, Router } from "@angular/router";
import { LabEqDbsFacade, LabEqDbsLoadError, LabEqRateTableDto, LabEqRateTableMemberDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import {  Observable, of } from "rxjs";
import { DatabaseResolver } from "./database.resolver";
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule } from "@jsverse/transloco";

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
            imports: [
                TranslocoTestingModule.forRoot({
                    langs: { en: {} },
                    translocoConfig: {
                    availableLangs: ['en'],
                        defaultLang: 'en',
                    }
            }),
            ],
            providers: [
                DatabaseResolver,
                { provide: LabEqDbsFacade, useFactory: () => labEqDbsFacadeStub },
                { provide: Router, useFactory: () => routerStub },        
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
        const loadAllSpy = jest.spyOn(facadeStub, 'loadAllLabEqDbs');
        const router = TestBed.inject(Router);
        jest.spyOn(router, 'getCurrentNavigation').mockReturnValue(<any>{});
        jest.spyOn(facadeStub, 'databasesLoaded$', 'get').mockReturnValue(of(true));

        const route: ActivatedRouteSnapshot = <any>{};
        flush();
        subject.resolve(route, <any>{});
        expect(loadAllSpy).toHaveBeenCalled();
    }));

    it('should NOT perform any redirects when there is an error loading databaes ', () => {
        const loadError = LabEqDbsLoadError({ error: Error('error') });
        actions$ = hot('a', { a: loadError });

        const facadeStub = TestBed.inject(LabEqDbsFacade);
        jest.spyOn(facadeStub, 'loadAllLabEqDbs');
        jest.spyOn(facadeStub, 'databaseError$', 'get').mockReturnValue(hot('a', { a: 'error' }));

        const route: ActivatedRouteSnapshot = <any>{};
        const expected$ = hot('#', null, loadError);
        expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    });

});

