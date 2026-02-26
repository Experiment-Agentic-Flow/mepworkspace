import { of, throwError } from 'rxjs';
import { provideZoneChangeDetection } from '@angular/core';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import {
    ProjectDto,
    ProjectArchitectDto,
    ProjectClientDto,
    ProjectService,
    ProjectArchitectService,
    ProjectClientService
} from '@hcworkspace/ecui/shared/projects/data-access';
import { ProjectEstimateService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { ProjectsAdminComponent } from './projects-admin.component';
import { ProjectServiceStub, ProjectArchitectServiceStub, ProjectClientServiceStub } from '../../shared-projects-feature.module.spec';

describe('ProjectsAdminComponent', () => {
    let component: ProjectsAdminComponent;
    let fixture: ComponentFixture<ProjectsAdminComponent>;

    beforeEach(async() => {
        const projectEstimateServiceStub = <any> {
            deleteEstimatesForProject(projectId: string) { return of(projectId) }
        };

        await TestBed.configureTestingModule({
            imports: [
              HttpClientTestingModule,
              UiCommonModule,
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                   defaultLang: 'en',
                }
              }),
              TranslocoLocaleModule
            ],
            declarations: [
                ProjectsAdminComponent
            ],
            providers: [
                    ProjectServiceStub.provide(),
              ProjectArchitectServiceStub.provide(),
              ProjectClientServiceStub.provide(),
              { provide: ProjectEstimateService, useFactory: () => projectEstimateServiceStub },
              provideZoneChangeDetection()
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ProjectsAdminComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });
    
    afterEach(() => {
        TestBed.resetTestingModule();
    });

    it('should create', () => {
        const spy = spyOn(TestBed.inject(ProjectService), 'getDeleted').and.returnValue(of([{id: '2', name: 'Deleted', isDeleted: true} as ProjectDto]));
        component.ngOnInit();

        expect(component).toBeDefined();
        expect(component.projects).toBeDefined();
        expect(component.deletedProjects).toBeDefined();
        expect(spy).toHaveBeenCalled();
        // else path
        const stub = TestBed.inject(ProjectService);
        spyOn(stub, 'get').and.returnValue(throwError('error'));
        component.ngOnInit();
    });

    it('can delete', () => {
        spyOn(TestBed.inject(ProjectService), 'getDeleted').and.returnValue(of([{id: '2', name: 'Deleted', isDeleted: true} as ProjectDto]));
        const spy = spyOn(TestBed.inject(ProjectService), 'get').and.returnValue(of([{id: '1', name: 'Test', isDeleted: false} as ProjectDto]));
        const spyArch = spyOn(TestBed.inject(ProjectArchitectService), 'get').and.returnValue(of([{name: 'Arch', id: '1'} as ProjectArchitectDto]));
        const spyClient = spyOn(TestBed.inject(ProjectClientService), 'get').and.returnValue(of([{name: 'Client', address: 'Address', id: '1'} as ProjectClientDto]));

        component.ngOnInit();

        expect(spy).toHaveBeenCalled();
        expect(spyArch).toHaveBeenCalled();
        expect(spyClient).toHaveBeenCalled();
        expect(component.projects.length).toBe(1);
        expect(component.architects.length).toBe(1);
        expect(component.clients.length).toBe(1);

        component.deleteArchitect('1');
        expect(component.architects.length).toBe(0);

        component.deleteClient('1');
        expect(component.clients.length).toBe(0);

        component.deleteProject('2');
        //expect(component.deletedProjects.length).toBe(0);
    });
})