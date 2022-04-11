/* tslint:disable:no-unused-variable */
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';

import { ManageProcurementProjectService } from '../../services/manage-procurement-project.service';
import { ManageProcurementProjectAddressComponent } from './manage-procurement-project-address.component';

describe('ManageProcurementProjectAddressComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManageProcurementProjectAddressComponent],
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
    const fixture = TestBed.createComponent(ManageProcurementProjectAddressComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should get the project form', () => {
    const mangeProcurementProjectService = TestBed.inject(ManageProcurementProjectService);
    const getProjectFormSpy = spyOn(mangeProcurementProjectService, 'getProjectForm').and.callThrough();

    const fixture = TestBed.createComponent(ManageProcurementProjectAddressComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.projectForm).toEqual(<any>{ test: 'test' });
    expect(getProjectFormSpy).toHaveBeenCalled();
  });
});
