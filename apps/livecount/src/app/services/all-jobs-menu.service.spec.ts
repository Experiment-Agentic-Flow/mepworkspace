import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from '../menu/menu-definition';
import { AllJobsMenuService } from './all-jobs-menu.service';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { of } from 'rxjs';

describe('AllJobsMenuService', () => {
  let licenseApi: LicenseApi;
  
  const menuDefinitionStub = {
    allJobs() {
      return <Menu>{ id: 'menuAllJobs', link: '/allJobs' };
    },
  };

  beforeEach(() => {
    licenseApi = MockService(LicenseApi);     
    licenseApi.getFeatureFlagStatus = () => of(false);   
    
    TestBed.configureTestingModule({
      providers: [
        AllJobsMenuService,
        { provide: LicenseApi, useValue: licenseApi },
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
      ],
    });
    
  });

  it('should be created', () => {    
     const subject = TestBed.inject(AllJobsMenuService);
     expect(subject).toBeTruthy();
  });

  it('should initialize allJobsMenu$ with an empty array when feature flag is false', () => {   
    const subject = TestBed.inject(AllJobsMenuService);

    subject.allJobsMenu$.subscribe((menu) => {
      expect(menu).toEqual([]);
    });
  });

  it('should return allJobs when have FF', () => {
    licenseApi.getFeatureFlagStatus = () => of(true);
    const subject = TestBed.inject(AllJobsMenuService);
  
    const emissions = [];
    subject.allJobsMenu$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0][0].id).toBe('menuAllJobs');
  });

});
