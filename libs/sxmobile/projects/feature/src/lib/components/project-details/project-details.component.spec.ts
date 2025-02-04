import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectDetailsComponent } from './project-details.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';

const mockProject: ProcurementProject = {
  id: '1',
  projectName: 'Westminster Building',
  formattedAddress: '123 A St. Beverly Hills, CA 90210',
  createdAt: new Date('01 July 2001').toDateString(),
  startDate: new Date('17 July 2001').toDateString(),
};

describe('ProjectDetailsComponent', () => {
  let component: ProjectDetailsComponent;
  let fixture: ComponentFixture<ProjectDetailsComponent>;
  let router: Router;
  let popupService: PopupControlService;

  const mockPopupControlService = {
    switchPopup: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
      ],
      declarations: [ProjectDetailsComponent],
      providers: [{ provide: PopupControlService, useValue: mockPopupControlService }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectDetailsComponent);
    component = fixture.componentInstance;
    component.project = mockProject;
    router = TestBed.inject(Router);
    popupService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate back', () => {
    const navigateSpy = jest.spyOn(router, 'navigate');
    component.navigateBack();
    expect(navigateSpy).toHaveBeenCalledWith(['..']);
  });

  it('should open project popup', () => {
    component.openProjectPopup();
    expect(popupService.switchPopup).toHaveBeenCalledWith(true, PopupTypes.Default);
  });
});
