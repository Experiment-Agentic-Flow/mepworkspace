import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { ProjectsConfig } from '../config/projectsConfig';
import { ProjectsService } from '../services/projects.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

describe('ProjectsService', () => {

    beforeEach(() =>{
        const config: ProjectsConfig = <any>{};

      TestBed.configureTestingModule({
        imports: [HttpClientTestingModule],
        providers: [
          ProjectsService,
          { provide: ProjectsConfig, useFactory: () => config }
        ]
      })
    });
  
    it('should be created', () => {
      const projectsService: ProjectsService = TestBed.inject(ProjectsService);
      expect(projectsService).toBeTruthy();
    });

    it('should get all of the projects', () => {
        const config: ProjectsConfig = TestBed.inject(ProjectsConfig);
        config.connectURI = 'http://projects.service';
    
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const subject: ProjectsService = TestBed.inject(ProjectsService);
    
        subject.getAllProjects().subscribe();
    
        const request = httpTestingController.expectOne('http://projects.service/projects');
        expect(request.request.method).toEqual('GET');
    });

    
    it('should set isAlive on false when ngOnDestroy is called', () => {
        const projectsService: ProjectsService = TestBed.inject(ProjectsService);

        projectsService.ngOnDestroy();

        expect(projectsService.isAlive).toEqual(false);
    });
});