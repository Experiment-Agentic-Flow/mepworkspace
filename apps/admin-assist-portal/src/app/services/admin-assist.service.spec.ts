import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AdminAssistService } from "./admin-assist.service";
import { ADMIN_ASSIST_BASE_URI } from "./token";
import { UserProfile } from "../models/user-profile.model";
import { ENVIRONMENT_TYPE } from "@hcworkspace/shared/platform/tokens";

describe('AdminAssistService', () => {
    let mockUserProfile: UserProfile;

    beforeEach(() => {
        mockUserProfile = {
            userId: 1,
            emailAddress: 'test@example.com',
            firstName: 'Test',
            lastName: 'User',
            userRoleTypes: ['Admin']
        } as UserProfile;

        TestBed.configureTestingModule({
          imports: [HttpClientTestingModule],
          providers: [
            AdminAssistService, 
            { provide: ADMIN_ASSIST_BASE_URI, useFactory: () => 'http://admin-assist' },
            { provide: ENVIRONMENT_TYPE, useFactory: () => 'test' }
          ],
        });
    });

    it('should be created', () => {
        const adminAssistService = TestBed.inject(AdminAssistService);
        expect(adminAssistService).toBeTruthy();
    });

    it('should get information about user', () => {
        const adminAssistURI = TestBed.inject(ADMIN_ASSIST_BASE_URI);
        const httpTestingController = TestBed.inject(HttpTestingController);
        const subject = TestBed.inject(AdminAssistService);
        const results = [];

        subject.getInternalMe().subscribe((result) => results.push(result));

        const request = httpTestingController.expectOne(`${adminAssistURI}/Users/Internal/Me`);
        request.flush(mockUserProfile);

        expect(results[0]).toEqual(mockUserProfile);
        expect(request.request.method).toEqual('GET');
        expect(request.request.url).toEqual(`${adminAssistURI}/Users/Internal/Me`);
    });

    it('should get information about distributors', () => {
        const adminAssistURI = TestBed.inject(ADMIN_ASSIST_BASE_URI);
        const httpTestingController = TestBed.inject(HttpTestingController);
        const subject = TestBed.inject(AdminAssistService);
        const results = [];

        subject.getDistributorsSummary().subscribe((result) => results.push(result));

        const request = httpTestingController.expectOne(`${adminAssistURI}/Distributors/Summary`);
        request.flush(mockUserProfile);

        expect(results[0]).toEqual(mockUserProfile);
        expect(request.request.method).toEqual('GET');
        expect(request.request.url).toEqual(`${adminAssistURI}/Distributors/Summary`);
    });
});