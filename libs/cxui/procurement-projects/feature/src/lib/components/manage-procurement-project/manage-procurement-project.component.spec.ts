import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';
import { ManageProcurementProjectService } from '@hcworkspace/cxui/procurement-projects/data-access';

import { ManageProcurementProjectComponent } from './manage-procurement-project.component';

describe('ManageProcurementProjectComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManageProcurementProjectComponent],
      providers: [
        {
          provide: ManageProcurementProjectService,
          useFactory: () =>
            MockService(ManageProcurementProjectService, {
              getProjectForm() {
                return <any>{ test: 'test' };
              },
            }),
        },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should get the project form', () => {
    const mangeProcurementProjectService = TestBed.inject(ManageProcurementProjectService);
    const getProjectFormSpy = spyOn(mangeProcurementProjectService, 'getProjectForm').and.callThrough();

    const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.projectForm).toEqual(<any>{ test: 'test' });
    expect(getProjectFormSpy).toHaveBeenCalled();
  });
});
