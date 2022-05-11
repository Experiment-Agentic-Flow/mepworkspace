import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed, inject } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { Store } from "@ngrx/store";
import { hot, readFirst } from '@nrwl/angular/testing';
import { Observable, of, empty } from 'rxjs';

import { LicenseApi } from '@hcworkspace/ecui/meplicense';
import { MepFeatureConfigService, MepFeatureConfig, MepFeatureAuthApi } from '@hcworkspace/ecui/mepfeature';
import { TwineFeatureGuard } from './twine-feature.guard';

const config: MepFeatureConfig = <any>{};

// TODO: Finish
describe('TwineFeatureGuard', () => {
    let gguard: TwineFeatureGuard;

    class RouterStub {
        parseUrl(url: string): Observable<UrlTree> {
            return of(new UrlTree());
        }
    }

    const licApi: LicenseApi = <any>{
        get activationComplete$() { return; },
        get licenseActive$() { return; },

        customerLoadAll() { },
        get validAuthentication$() { return of(null); },
        get customerLoaded$() { return; },
        get customerCount$() { return; },
        get selectedCustomer$() { return; },
        get allCustomer$() { return; },
        get licenseLoaded$() { return; },
        get customer$() { return; },
        get customerClaimAcquired$() { return; }
    }

    const authApi: MepFeatureAuthApi = <any>{
        logout() {}
    };
    const storeStub = <any>{
        select(selector: any) { return empty(); },
        dispatch(action: any) { }
    }
    
    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [
                TwineFeatureGuard,
                { provide: MepFeatureConfigService, useFactory: () => config },
                { provide: MepFeatureAuthApi, useFactory: () => authApi },
                { provide: LicenseApi, useFactory: () => licApi },
                { provide: Store, useValue: storeStub },
                { provide: Router, useClass: RouterStub }
            ]
        });
        gguard = TestBed.inject(TwineFeatureGuard);
    });

    it('should create', inject([TwineFeatureGuard], (guard: TwineFeatureGuard) => {
        expect(guard).toBeDefined();

        const testFacade = TestBed.inject(LicenseApi);

        spyOnProperty(testFacade, 'activationComplete$').and.returnValue(hot('ek', { e: true, k: true }));
        spyOnProperty(testFacade, 'licenseActive$').and.returnValue(hot('kk', { e: true, k: true }));

        expect(guard.canActivate()).toBeDefined();
    }));
})