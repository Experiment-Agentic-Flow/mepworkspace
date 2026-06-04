import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsGroupService } from './application-settings-group.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';
import { ApplicationSettingsGroup } from '../models/application-settings-group.model';
import { HttpErrorResponse } from '@angular/common/http';

const BASE_URI = 'https://applicationsettings';
const APP_ID = 'test-app-id';

describe('ApplicationSettingsGroupService', () => {
  describe('when ENVIRONMENT_APPLICATION_ID is provided', () => {
    let service: ApplicationSettingsGroupService;
    let httpTestingController: HttpTestingController;

    beforeEach(() => {
      jest.resetAllMocks();
      TestBed.configureTestingModule({
        imports: [HttpClientTestingModule],
        providers: [
          ApplicationSettingsGroupService,
          { provide: APPLICATION_SETTINGS_BASE_URI, useValue: BASE_URI },
          { provide: ENVIRONMENT_APPLICATION_ID, useValue: APP_ID },
        ],
      });
      service = TestBed.inject(ApplicationSettingsGroupService);
      httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
      httpTestingController.verify();
    });

    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    describe('getAllApplicationSettingsGroups', () => {
      it('should return an Observable of ApplicationSettingsGroup[] when successful', () => {
        // Arrange
        const mockResponse: ApplicationSettingsGroup[] = [
          { id: '1', settingName: 'Group 1', value: [] },
          { id: '2', settingName: 'Group 2', value: [] },
        ];

        // Act
        service.getAllApplicationSettingsGroups('groupKey').subscribe((response) => {
          // Assert
          expect(response).toEqual(mockResponse);
        });

        const req = httpTestingController.expectOne(`${BASE_URI}/SettingsGroup/groupKey/list`);
        expect(req.request.method).toEqual('GET');
        expect(req.request.headers.get('X-Application')).toEqual(APP_ID);
        req.flush(mockResponse);
      });

      it('should catch errors when request fails', () => {
        // Act
        service.getAllApplicationSettingsGroups('groupKey').subscribe({
          error: (err) => {
            // Assert
            expect(err).toBeTruthy();
          },
        });

        const req = httpTestingController.expectOne(`${BASE_URI}/SettingsGroup/groupKey/list`);
        req.flush(null, { status: 500, statusText: 'Internal Server Error' });
      });
    });

    describe('saveApplicationSettingsGroup', () => {
      it('should save the application settings group when successful', () => {
        // Arrange
        const mockResponse: ApplicationSettingsGroup = { id: '1', settingName: 'Group 1', value: [] };

        // Act
        service.saveApplicationSettingsGroup('groupKey', mockResponse).subscribe((response) => {
          // Assert
          expect(response).toEqual(mockResponse);
        });

        const req = httpTestingController.expectOne(`${BASE_URI}/SettingsGroup/groupKey`);
        expect(req.request.method).toEqual('POST');
        expect(req.request.body).toEqual(mockResponse);
        expect(req.request.headers.get('X-Application')).toEqual(APP_ID);
        req.flush(mockResponse);
      });

      it('should catch errors when request fails', () => {
        // Arrange
        const mockErrorBody: any = { message: 'Internal Server Error' };

        // Act
        service.saveApplicationSettingsGroup('groupKey', null as unknown as ApplicationSettingsGroup).subscribe({
          error: (err: HttpErrorResponse) => {
            // Assert
            expect(err).toBeInstanceOf(HttpErrorResponse);
            expect(err.status).toEqual(500);
            expect(err.statusText).toEqual('Internal Server Error');
            expect(err.error.message).toEqual('Internal Server Error');
          },
        });

        const req = httpTestingController.expectOne(`${BASE_URI}/SettingsGroup/groupKey`);
        req.flush(mockErrorBody, { status: 500, statusText: 'Internal Server Error' });
      });
    });

    describe('getApplicationSettingById', () => {
      it('should return an Observable of ApplicationSettingsGroup when successful', () => {
        // Arrange
        const mockResponse: ApplicationSettingsGroup = { id: '1', settingName: 'Group 1', value: [] };

        // Act
        service.getApplicationSettingById('groupKey', '1').subscribe((response) => {
          // Assert
          expect(response).toEqual(mockResponse);
        });

        const req = httpTestingController.expectOne(`${BASE_URI}/SettingsGroup/groupKey/1`);
        expect(req.request.method).toEqual('GET');
        expect(req.request.headers.get('X-Application')).toEqual(APP_ID);
        req.flush(mockResponse);
      });

      it('should catch errors when request fails', () => {
        // Act
        service.getApplicationSettingById('groupKey', '1').subscribe({
          error: (err) => {
            // Assert
            expect(err).toBeTruthy();
          },
        });

        const req = httpTestingController.expectOne(`${BASE_URI}/SettingsGroup/groupKey/1`);
        req.flush(null, { status: 500, statusText: 'Internal Server Error' });
      });
    });

    describe('updateApplicationSettingById', () => {
      it('should update the application setting by id when successful', () => {
        // Arrange
        const mockResponse: ApplicationSettingsGroup = { id: '1', settingName: 'Group 1', value: [] };
        const groupKey = 'groupKey';
        const id = '1';
        const propertyPath = 'propertyPath';
        const value = 'value';

        // Act
        service.updateApplicationSettingById(groupKey, id, propertyPath, value).subscribe((response) => {
          // Assert
          expect(response).toEqual(mockResponse);
        });

        const req = httpTestingController.expectOne(`${BASE_URI}/SettingsGroup/${groupKey}/${id}/update`);
        expect(req.request.method).toEqual('POST');
        expect(req.request.body).toEqual({ propertyKey: propertyPath, propertyValue: value });
        expect(req.request.headers.get('X-Application')).toEqual(APP_ID);
        req.flush(mockResponse);
      });

      it('should catch errors when request fails', () => {
        // Arrange
        const groupKey = 'groupKey';
        const id = '1';

        // Act
        service.updateApplicationSettingById(groupKey, id, 'propertyPath', 'value').subscribe({
          error: (err) => {
            // Assert
            expect(err).toBeTruthy();
          },
        });

        const req = httpTestingController.expectOne(`${BASE_URI}/SettingsGroup/${groupKey}/${id}/update`);
        req.flush(null, { status: 500, statusText: 'Internal Server Error' });
      });
    });

    describe('deleteApplicationSettingById', () => {
      it('should delete the application setting by id when successful', () => {
        // Arrange
        const groupKey = 'groupKey';
        const id = '1';

        // Act
        service.deleteApplicationSettingById(groupKey, id).subscribe((response) => {
          // Assert
          expect(response).toEqual(true);
        });

        const req = httpTestingController.expectOne(`${BASE_URI}/SettingsGroup/${groupKey}/${id}`);
        expect(req.request.method).toEqual('DELETE');
        expect(req.request.headers.get('X-Application')).toEqual(APP_ID);
        req.flush(true);
      });

      it('should catch errors when request fails', () => {
        // Arrange
        const groupKey = 'groupKey';
        const id = '1';

        // Act
        service.deleteApplicationSettingById(groupKey, id).subscribe({
          error: (err) => {
            // Assert
            expect(err).toBeTruthy();
          },
        });

        const req = httpTestingController.expectOne(`${BASE_URI}/SettingsGroup/${groupKey}/${id}`);
        req.flush(null, { status: 500, statusText: 'Internal Server Error' });
      });
    });

    describe('isApplicationSettingsGroupExists', () => {
      it('should return true when group exists', () => {
        // Arrange
        const groupKey = 'groupKey';

        // Act
        service.isApplicationSettingsGroupExists(groupKey).subscribe((response) => {
          // Assert
          expect(response).toEqual(true);
        });

        const req = httpTestingController.expectOne(`${BASE_URI}/SettingsGroup/${groupKey}/isgroupexists`);
        expect(req.request.method).toEqual('GET');
        expect(req.request.headers.get('X-Application')).toEqual(APP_ID);
        req.flush(true);
      });

      it('should catch errors when request fails', () => {
        // Arrange
        const groupKey = 'groupKey';

        // Act
        service.isApplicationSettingsGroupExists(groupKey).subscribe({
          error: (err) => {
            // Assert
            expect(err).toBeTruthy();
          },
        });

        const req = httpTestingController.expectOne(`${BASE_URI}/SettingsGroup/${groupKey}/isgroupexists`);
        req.flush(null, { status: 500, statusText: 'Internal Server Error' });
      });
    });
  }); // end: when ENVIRONMENT_APPLICATION_ID is provided

  describe('when ENVIRONMENT_APPLICATION_ID is not provided', () => {
    let service: ApplicationSettingsGroupService;
    let httpTestingController: HttpTestingController;

    beforeEach(() => {
      jest.resetAllMocks();
      TestBed.configureTestingModule({
        imports: [HttpClientTestingModule],
        providers: [
          ApplicationSettingsGroupService,
          { provide: APPLICATION_SETTINGS_BASE_URI, useValue: BASE_URI },
          { provide: ENVIRONMENT_APPLICATION_ID, useValue: null },
        ],
      });
      service = TestBed.inject(ApplicationSettingsGroupService);
      httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
      httpTestingController.verify();
    });

    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should send X-Application header as empty string when making requests', () => {
      // Act
      service.getAllApplicationSettingsGroups('groupKey').subscribe();

      // Assert
      const req = httpTestingController.expectOne(`${BASE_URI}/SettingsGroup/groupKey/list`);
      expect(req.request.headers.get('X-Application')).toEqual('');
      req.flush([]);
    });
  });
});
