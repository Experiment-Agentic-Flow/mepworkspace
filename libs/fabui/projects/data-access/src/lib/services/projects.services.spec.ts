import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ProjectsDataAccessConfig } from '../config/projects.config';
import { ProjectsService } from './projects.services';

describe('ProjectsService', () => {
	let service: ProjectsService;
	let httpMock: HttpTestingController;

	beforeEach(() => {
		TestBed.configureTestingModule({
			imports: [HttpClientTestingModule],
			providers: [
				ProjectsService,
				{ provide: ProjectsDataAccessConfig, useValue: { apiUrl: 'https://api.test' } },
			],
		});

		service = TestBed.inject(ProjectsService);
		httpMock = TestBed.inject(HttpTestingController);
	});

	afterEach(() => {
		httpMock.verify();
	});

	it('should request projects with provided paging values', () => {
		service.getProjects(3, 25).subscribe();

		const request = httpMock.expectOne('https://api.test/projects?page=3&pageSize=25');
		expect(request.request.method).toBe('GET');
		request.flush([]);
	});

	it('should use default paging when values are omitted', () => {
		service.getProjects().subscribe();

		const request = httpMock.expectOne('https://api.test/projects?page=1&pageSize=100');
		expect(request.request.method).toBe('GET');
		request.flush([]);
	});
});
