import { TestBed, inject } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MenuOptions } from '@hcworkspace/shared/navigation/model';
import { MenuDefinition } from './menu-definition';
import { MenuJobsConfig } from './menu-jobs-config';

describe('MenuJobsConfig', () => {
  const menuDefinitionStub = {
    jobs() {
      return <any>{ id: 'menuJobs', link: '/jobs' };
    },

    drawings() {
      return <any>{ id: 'menuDrawings', link: '/drawings' };
    },

    graphicalTakeoff() {
      return <any>{ id: 'menuGraphicalTakeoff', link: '/graphical-takeoff' };
    },

    settings() {
      return <any>{ id: 'menuSettings', link: '/settings' };
    },

    separator() {
      return <any>{ isSeparator: true };
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MenuJobsConfig,
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) }
      ],
    });
  });

  it('should create', inject([MenuJobsConfig], (service: MenuJobsConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should include the Drawings and jobs when menu type is jobs ', () => {
    const subject = TestBed.inject(MenuJobsConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((opt: MenuOptions) => {
      emissions.push(opt);
    });
    expect(emissions[0].menuTop[0].id).toEqual('menuJobs');
    expect(emissions[0].menuTop[1].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[2].id).toEqual('menuDrawings');
  })
});
