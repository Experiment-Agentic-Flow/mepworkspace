import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsGroupService } from './application-settings-group.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';
import { ApplicationSettingsGroup } from '../models/application-settings-group.model';
import { HttpErrorResponse } from '@angular/common/http';

describe('ApplicationSettingsGroupService', () => {
  let service: ApplicationSettingsGroupService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ApplicationSettingsGroupService,
        { provide: APPLICATION_SETTINGS_BASE_URI, useValue: 'https://applicationsettings' },
      ],
    });
    service = TestBed.inject(ApplicationSettingsGroupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getAllApplicationSettingsGroups', () => {
    it('should return an Observable of ApplicationSettingsGroup[]', () => {
      const mockResponse: ApplicationSettingsGroup[] = [
        { id: '1', settingName: 'Group 1', value: [] },
        { id: '2', settingName: 'Group 2', value: [] },
      ];
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      service.getAllApplicationSettingsGroups('groupKey').subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });
      const req = httpTestingController.expectOne(`${applicationSettingsBaseURI}/SettingsGroup/groupKey/list`);
      expect(req.request.method).toEqual('GET');
      req.flush(mockResponse);
    });
    it('should catch errors', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      service.getAllApplicationSettingsGroups('groupKey').subscribe({
        error: (err) => {
          expect(err).toBeTruthy();
        },
      });
      const req = httpTestingController.expectOne(`${applicationSettingsBaseURI}/SettingsGroup/groupKey/list`);
      expect(req.request.method).toEqual('GET');
      req.flush(null, { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('saveApplicationSettingsGroup', () => {
    it('should save the application settings group', () => {
      const mockResponse: ApplicationSettingsGroup = { id: '1', settingName: 'Group 1', value: [] };
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      service.saveApplicationSettingsGroup('groupKey', mockResponse).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });
      const req = httpTestingController.expectOne(`${applicationSettingsBaseURI}/SettingsGroup/groupKey`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(mockResponse);
      req.flush(mockResponse);
    });
    it('should catch errors', () => {
      const mockResponse: any = { message: 'Internal Server Error' };
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      service.saveApplicationSettingsGroup('groupKey', null).subscribe({
        error: (err: HttpErrorResponse) => {
          expect(err).toBeInstanceOf(HttpErrorResponse);
          expect(err.status).toEqual(500);
          expect(err.statusText).toEqual('Internal Server Error');
          expect(err.error.message).toEqual('Internal Server Error');
        },
      });
      const req = httpTestingController.expectOne(`${applicationSettingsBaseURI}/SettingsGroup/groupKey`);
      expect(req.request.method).toEqual('POST');
      req.flush(mockResponse, { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('getApplicationSettingById', () => {
    it('should return an Observable of ApplicationSettingsGroup', () => {
      const mockResponse: ApplicationSettingsGroup = { id: '1', settingName: 'Group 1', value: [] };
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      service.getApplicationSettingById('groupKey', '1').subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });
      const req = httpTestingController.expectOne(`${applicationSettingsBaseURI}/SettingsGroup/groupKey/1`);
      expect(req.request.method).toEqual('GET');
      req.flush(mockResponse);
    });
    it('should catch errors', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      service.getApplicationSettingById('groupKey', '1').subscribe({
        error: (err) => {
          expect(err).toBeTruthy();
        },
      });
      const req = httpTestingController.expectOne(`${applicationSettingsBaseURI}/SettingsGroup/groupKey/1`);
      expect(req.request.method).toEqual('GET');
      req.flush(null, { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('updateApplicationSettingById', () => {
    it('should update the application setting by id', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      const mockResponse: ApplicationSettingsGroup = { id: '1', settingName: 'Group 1', value: [] };
      const groupKey = 'groupKey';
      const id = '1';
      const propertyPath = 'propertyPath';
      const value = 'value';

      service.updateApplicationSettingById(groupKey, id, propertyPath, value).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTestingController.expectOne(
        `${applicationSettingsBaseURI}/SettingsGroup/${groupKey}/${id}/update`
      );
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({ propertyKey: propertyPath, propertyValue: value });
      req.flush(mockResponse);
    });

    it('should catch errors', () => {
      const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const groupKey = 'groupKey';
      const id = '1';
      const propertyPath = 'propertyPath';
      const value = 'value';

      service.updateApplicationSettingById(groupKey, id, propertyPath, value).subscribe({
        error: (err) => {
          expect(err).toBeTruthy();
        },
      });

      const req = httpTestingController.expectOne(
        `${applicationSettingsBaseURI}/SettingsGroup/${groupKey}/${id}/update`
      );
      expect(req.request.method).toEqual('POST');
      req.flush(null, { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('deleteApplicationSettingById', () => {
    it('should delete the application setting by id', () => {
      const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const groupKey = 'groupKey';
      const id = '1';

      service.deleteApplicationSettingById(groupKey, id).subscribe((response) => {
        expect(response).toEqual(true);
      });

      const req = httpTestingController.expectOne(`${applicationSettingsBaseURI}/SettingsGroup/${groupKey}/${id}`);
      expect(req.request.method).toEqual('DELETE');
      req.flush(true);
    });

    it('should catch errors', () => {
      const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const groupKey = 'groupKey';
      const id = '1';

      service.deleteApplicationSettingById(groupKey, id).subscribe({
        error: (err) => {
          expect(err).toBeTruthy();
        },
      });

      const req = httpTestingController.expectOne(`${applicationSettingsBaseURI}/SettingsGroup/${groupKey}/${id}`);
      expect(req.request.method).toEqual('DELETE');
      req.flush(null, { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('isApplicationSettingsGroupExists', () => {
    it('should return true if the group exists', () => {
      const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const groupKey = 'groupKey';
      const mockResponse = true;

      service.isApplicationSettingsGroupExists(groupKey).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTestingController.expectOne(
        `${applicationSettingsBaseURI}/SettingsGroup/${groupKey}/isgroupexists`
      );
      expect(req.request.method).toEqual('GET');
      req.flush(mockResponse);
    });

    it('should catch errors', () => {
      const groupKey = 'groupKey';
      const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      service.isApplicationSettingsGroupExists(groupKey).subscribe({
        error: (err) => {
          expect(err).toBeTruthy();
        },
      });

      const req = httpTestingController.expectOne(
        `${applicationSettingsBaseURI}/SettingsGroup/${groupKey}/isgroupexists`
      );
      expect(req.request.method).toEqual('GET');
      req.flush(null, { status: 500, statusText: 'Internal Server Error' });
    });
  });
});
