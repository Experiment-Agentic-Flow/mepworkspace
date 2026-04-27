import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';

import { ProjectService } from './project.service';
import { ProjectItemTypes } from '../models/dto/project-item-types';
import { ProjectConfig } from '../config/project.config';

const config: ProjectConfig = <any>{ projectURI: 'https://dev-projectTest' };

describe(ProjectService.name, () => {
  let service: ProjectService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: ProjectConfig, useValue: config }]
    });
    service = TestBed.inject(ProjectService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAllProjects', () => {
    const httpTestingController = TestBed.inject(HttpTestingController);

    let results: any;
    service.getAllProjects().subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/`);
    testRequest.flush([]);

    expect(results).toBeDefined();
    expect(results.length).toBe(0);
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.projectURI}/projects/`);
  });

  it('getConnectConfig', () => {
    const httpTestingController = TestBed.inject(HttpTestingController);

    let results: any;
    service.getConnectConfig().subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/connectconfig`);
    testRequest.flush({});

    expect(results).toBeDefined();
  });

  it('getConfigAndProjects', () => {
    const httpTestingController = TestBed.inject(HttpTestingController);

    let results: any;
    service.getConfigAndProjects().subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/configprojects`);
    testRequest.flush({});

    expect(results).toBeDefined();
  });

  it('getConnectLicenses', () => {
    const httpTestingController = TestBed.inject(HttpTestingController);

    let results: any;
    service.getConnectLicenses().subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/connectlicenses`);
    testRequest.flush({});

    expect(results).toBeDefined();
  });

  it('create', () => {
    const httpTestingController = TestBed.inject(HttpTestingController);

    let results: any;
    service.create(new FormData()).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/create`);
    testRequest.flush({});

    expect(results).toBeDefined();
  });

  it('getThumbnail', () => {
    const httpTestingController = TestBed.inject(HttpTestingController);

    const id = '1';
    let results: any;
    service.getThumbnail(id).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/${id}/thumbnail`);
    testRequest.flush(new Blob());

    expect(results).toBeDefined();
  });

  it('setThumbnail', () => {
    const httpTestingController = TestBed.inject(HttpTestingController);

    const id = '1';
    const formData = new FormData();
    let results: any;
    service.setThumbnail(id, formData).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/${id}/setthumbnail`);
    testRequest.flush({});

    expect(results).toBeDefined();
  });

  it('getDetails', () => {
    const httpTestingController = TestBed.inject(HttpTestingController);

    const id = '1';
    let results: any;
    service.getDetails(id).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/${id}/details`);
    testRequest.flush({});

    expect(results).toBeDefined();
  });

  // Members
  it('getMembers', () => {
    const httpTestingController = TestBed.inject(HttpTestingController);

    const id = '1';
    let results: any;
    service.getMembers(id).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/${id}/members`);
    testRequest.flush({});

    expect(results).toBeDefined();
  });

  it('inviteMember', () => {
    const httpTestingController = TestBed.inject(HttpTestingController);

    const id = '1';
    const email = 'someone@example.com';
    let results: any;
    service.inviteMember(id, email).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/${id}/invitemember?email=${email}`);
    testRequest.flush({});

    expect(results).toBeDefined();
  });

  it('removeMember', () => {
    const httpTestingController = TestBed.inject(HttpTestingController);

    const id = '1';
    const userId = '2';
    let results: any;
    service.removeMember(id, userId).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.projectURI}/projects/${id}/removemember?userId=${userId}`);
    testRequest.flush({});

    expect(results).toBeDefined();
  });

  it('changeRole', () => {
    const httpTestingController = TestBed.inject(HttpTestingController);

    const id = '1';
    const userId = '2';
    const role = 'ADMIN';
    let results: any;
    service.changeRole(id, userId, role).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(
      `${config.projectURI}/projects/${id}/changerole?userId=${userId}&role=${role}`
    );
    testRequest.flush({});

    expect(results).toBeDefined();
  });
});
