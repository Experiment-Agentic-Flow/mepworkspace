import { Injector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { getBrowserCultureLang } from '@jsverse/transloco';
import { environment } from 'apps/electricaldomain/src/environments/environment';
import { AptrinsicService } from 'libs/shared/platform/gainsight/util/src/lib/services/aptrinsic.service';
import { SessionToken } from 'libs/shared/platform/mep-authenticate/data-access/src/lib/models/session-token.model';
import { TokenParserService } from 'libs/shared/platform/mep-authenticate/data-access/src/lib/services/token-parser.service';
import { accessModeExternal, ElectricalDomainAuthService } from '../auth.services';
import { GainsightHelperService } from './gainsight-helper-service';

jest.mock('libs/shared/platform/gainsight/model/src/lib/models/gainsight-account', () => ({
    GainsightAccount: jest.fn().mockImplementation(() => ({}))
}));

jest.mock('libs/shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
    ElectricalDomainGainSightUser: jest.fn().mockImplementation(() => ({}))
}));

jest.mock('libs/shared/platform/gainsight/util/src/lib/services/aptrinsic.service', () => ({
    AptrinsicService: jest.fn().mockImplementation(() => ({}))
}));

jest.mock('libs/shared/platform/mep-authenticate/data-access/src/lib/services/token-parser.service', () => ({
    TokenParserService: jest.fn().mockImplementation(() => ({}))
}));

jest.mock('libs/shared/platform/mep-authenticate/data-access/src/lib/+state/mep-authenticate.facade', () => ({
    MepAuthenticateFacade: jest.fn().mockImplementation(() => ({}))
}));

describe('GainsightHelperService', () => {
    let service: GainsightHelperService;
    let aptrinsicService: jest.Mocked<AptrinsicService>;
    let electricalDomainAuthService: jest.Mocked<ElectricalDomainAuthService>;
    let tokenParserService: jest.Mocked<TokenParserService>;

    beforeEach(() => {
        aptrinsicService = {
            initializeGainsight: jest.fn(),
            aptrinsicIdentify: jest.fn(),
        } as unknown as jest.Mocked<AptrinsicService>;

        electricalDomainAuthService = {
            getAccessMode: jest.fn(),
            getAccessToken: jest.fn(),
            clientAppInfo: {
              pipe: jest.fn().mockReturnValue({
                  subscribe: jest.fn((cb) => {
                      cb({ appVersion: "unknown", appName: "unknown" });
                      return { unsubscribe: jest.fn() };
                  })
              })
            }
        } as unknown as jest.Mocked<ElectricalDomainAuthService>;

        tokenParserService = {
            decodeJwtClaims: jest.fn(),
        } as unknown as jest.Mocked<TokenParserService>;

        TestBed.configureTestingModule({
            providers: [
                GainsightHelperService,
                { provide: AptrinsicService, useValue: aptrinsicService },
                { provide: ElectricalDomainAuthService, useValue: electricalDomainAuthService },
                { provide: TokenParserService, useValue: tokenParserService },
            ],
        });

        service = TestBed.inject(GainsightHelperService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('prepareGainSightWhenAccessModeExternal', () => {
        it('should not call aptrinsicService if not in external mode', () => {
            electricalDomainAuthService.getAccessMode.mockReturnValue('not-external');
            service.prepareGainsightWhenAccessModeExternal();
            expect(aptrinsicService.initializeGainsight).not.toHaveBeenCalled();
            expect(aptrinsicService.aptrinsicIdentify).not.toHaveBeenCalled();
        });

        it('should not call aptrinsicService if accessToken is falsy', () => {
            electricalDomainAuthService.getAccessMode.mockReturnValue(accessModeExternal);
            electricalDomainAuthService.getAccessToken.mockReturnValue('');
            service.prepareGainsightWhenAccessModeExternal();
            expect(aptrinsicService.initializeGainsight).not.toHaveBeenCalled();
            expect(aptrinsicService.aptrinsicIdentify).not.toHaveBeenCalled();
        });

        it('should not call aptrinsicService if decodeJwtClaims throws', () => {
            electricalDomainAuthService.getAccessMode.mockReturnValue(accessModeExternal);
            electricalDomainAuthService.getAccessToken.mockReturnValue('token');
            tokenParserService.decodeJwtClaims.mockImplementation(() => { throw new Error('decode error'); });
            service.prepareGainsightWhenAccessModeExternal();
            expect(aptrinsicService.initializeGainsight).not.toHaveBeenCalled();
            expect(aptrinsicService.aptrinsicIdentify).not.toHaveBeenCalled();
        });

        it('should initialize Gainsight and identify user if in external mode and token is valid', () => {
            electricalDomainAuthService.getAccessMode.mockReturnValue(accessModeExternal);
            electricalDomainAuthService.getAccessToken.mockReturnValue('token');
            tokenParserService.decodeJwtClaims.mockReturnValue({
                sub: 'user-id',
                given_name: 'John',
                family_name: 'Doe'
            });

            const injector = TestBed.inject(Injector);
            runInInjectionContext(injector, () => {
                service.prepareGainsightWhenAccessModeExternal();
            });

            const expectedUser = {
                id: 'user-id',
                email: 'unknown',
                lastName: 'unknown',
                firstName: 'unknown',
                isElectricalUser: true,
                isMechanicalUser: false,
                BrowserLanguage: getBrowserCultureLang(),
                clientAppName: "unknown",
                clientAppVersion: "unknown",
            };

            const expectedAccount = {
                name: 'unknown'
            };

            expect(aptrinsicService.initializeGainsight).toHaveBeenCalledTimes(1);
            expect(aptrinsicService.initializeGainsight).toHaveBeenCalledWith(environment.aptrinsicKey);
            
            expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledTimes(1);
            expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(expectedUser, expectedAccount);
        });
    });

    describe('identifyGainSightUser', () => {
        it('should set user and account details from sessionToken and claims', () => {
            const sessionToken: SessionToken = {
                uuid: 'uuid-1',
                expires: 'expires',
                accessToken: 'access-token',
                idToken: 'id-token',
                name: 'John Doe',
                email: 'john@example.com',
                roles: [],
                jwt: 'jwt-token'
            };
            tokenParserService.decodeJwtClaims.mockReturnValue({
                given_name: 'John',
                family_name: 'Doe'
            });

            service.identifyGainsightUser(sessionToken);

            const expectedUser = {
                id: 'uuid-1',
                email: 'john@example.com',
                lastName: 'Doe',
                firstName: 'John',
                isElectricalUser: true,
                isMechanicalUser: false,
                BrowserLanguage: getBrowserCultureLang(),
                clientAppName: "unknown",
                clientAppVersion: "unknown",
            };

            const expectedAccount = {
                name: 'John Doe'
            };

            expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledTimes(1);
            expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(expectedUser, expectedAccount);
        });

        it('should handle missing given_name or family_name gracefully', () => {
            const sessionToken: SessionToken = {
                uuid: 'uuid-2',
                expires: 'expires',
                accessToken: 'access-token',
                idToken: 'id-token',
                name: '',
                email: 'jane@example.com',
                roles: [],
                jwt: 'jwt-token'
            };
            tokenParserService.decodeJwtClaims.mockReturnValue({
                given_name: undefined,
                family_name: 'Smith'
            });

            service.identifyGainsightUser(sessionToken);

            const expectedUser = {
                id: 'uuid-2',
                email: 'jane@example.com',
                lastName: 'Smith',
                firstName: 'unknown',
                isElectricalUser: true,
                isMechanicalUser: false,
                BrowserLanguage: getBrowserCultureLang(),
                clientAppName: "unknown",
                clientAppVersion: "unknown",
            };

            const expectedAccount = {
                name: 'Smith'
            };

            expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledTimes(1);
            expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(expectedUser, expectedAccount);
        });

        it('should set account name to unknown if both names are missing', () => {
            const sessionToken: SessionToken = {
                uuid: 'uuid-3',
                expires: 'expires',
                accessToken: 'access-token',
                idToken: 'id-token',
                name: '',
                email: 'noone@example.com',
                roles: [],
                jwt: 'jwt-token'
            };
            tokenParserService.decodeJwtClaims.mockReturnValue({
                given_name: undefined,
                family_name: undefined
            });

            service.identifyGainsightUser(sessionToken);

            const expectedUser = {
                id: 'uuid-3',
                email: 'noone@example.com',
                lastName: 'unknown',
                firstName: 'unknown',
                isElectricalUser: true,
                isMechanicalUser: false,
                BrowserLanguage: getBrowserCultureLang(),
                clientAppName: "unknown",
                clientAppVersion: "unknown",
            };

            const expectedAccount = {
                name: 'unknown'
            };

            expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledTimes(1);
            expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(expectedUser, expectedAccount);
        });

        it('should handle decodeJwtClaims throwing an error', () => {
            const sessionToken: SessionToken = {
                uuid: 'uuid-4',
                expires: 'expires',
                accessToken: 'access-token',
                idToken: 'id-token',
                name: '',
                email: 'fail@example.com',
                roles: [],
                jwt: 'jwt-token'
            };
            tokenParserService.decodeJwtClaims.mockImplementation(() => { throw new Error('decode error'); });

            service.identifyGainsightUser(sessionToken);

            // Since the implementation just returns on error, aptrinsicIdentify should not be called
            expect(aptrinsicService.aptrinsicIdentify).not.toHaveBeenCalled();
        });
    });
});