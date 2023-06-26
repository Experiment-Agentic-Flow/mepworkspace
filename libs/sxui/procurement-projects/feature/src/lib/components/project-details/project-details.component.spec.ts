import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { StateService as ProjectFeatureStateServiceInterface } from '../../application-services/state.service';

import { ProjectDistributorsGridComponent } from '../project-distributors-grid/project-distributors-grid.component';
import { ProjectDetailsComponent } from './project-details.component';
import { EMPTY, of } from 'rxjs';
import { AddressResponse } from '@hcworkspace/shared/platform/projects/model';

describe('ProjectDetailsComponent', () => {
  let component: ProjectDetailsComponent;
  let fixture: ComponentFixture<ProjectDetailsComponent>;

  beforeEach(async () => {
    const stateServiceStub = MockService(ProjectFeatureStateServiceInterface, {
      address$: EMPTY
    });

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ProjectDetailsComponent, MockComponent(ProjectDistributorsGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ProjectFeatureStateServiceInterface, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get projectsDetails in ngOnInit ', () => {
    expect(component.projectDetails).not.toBeNull();
  });

  it('should emit an event on onEditClicked', () => {
    const fixture = TestBed.createComponent(ProjectDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const emitSpy = spyOn(component.editProjectClicked, 'emit');

    component.onEditClicked();

    expect(emitSpy).toHaveBeenCalled();
  });

  it('should populate the addressResponse with the infromation from state', () => {
    const addressMock = {
      address: 'address',
      city: 'city',
      country: 'country',
      state: 'state',
      postalCode: 'postalCode'
    } as AddressResponse;

    const fixture = TestBed.createComponent(ProjectDetailsComponent);
    const component = fixture.componentInstance;

    const stateService = TestBed.inject(ProjectFeatureStateServiceInterface);
    stateService.address$ = of(addressMock);

    fixture.detectChanges();

    expect(component.addressResponse).toEqual(addressMock);
  });
});
