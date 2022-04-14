/* tslint:disable:no-unused-variable */
import { TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';

import { ManageProcurementProjectService } from '../../services/manage-procurement-project.service';
import { ManageProcurementProjectAddressComponent } from './manage-procurement-project-address.component';

describe('ManageProcurementProjectAddressComponent', () => {
  beforeEach(async () => {
    const formBuilder: FormBuilder = new FormBuilder();
    await TestBed.configureTestingModule({
      declarations: [ManageProcurementProjectAddressComponent],
      imports: [TranslocoTestingModule, ReactiveFormsModule, FormsModule],
      providers: [
        {
          provide: ManageProcurementProjectService,
          useFactory: () =>
            MockService(ManageProcurementProjectService, {
              getProjectForm() {
                return formBuilder.group({
                  projectAddress: [],
                });
              },
            }),
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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

    expect(component.projectForm.controls.projectAddress).toBeDefined();
    expect(getProjectFormSpy).toHaveBeenCalled();
  });
});
