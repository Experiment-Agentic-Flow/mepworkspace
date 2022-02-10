import { inject, TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from './menu-definition';
import { MenuProjectsConfig } from './menu-projects-config';

describe('MenuProjectsConfig', () => {
  const menuDefinitionStub = {
    projects() {
      return <any>{ id: 'menuProjects' };
    },
    myDistributors() {
      return <any>{ id: 'menuMyDistributors' }
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MenuProjectsConfig,
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
      ],
    });
  });

  it('should create', inject([MenuProjectsConfig], (service: MenuProjectsConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should get the projects menu with Projects', () => {
    const subject = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(1);
    expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
  });

  it('should get the projects menu with MyDistributors', () => {
    const subject = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuBottom.length).toEqual(1);
    expect(emissions[0].menuBottom[0].id).toEqual('menuMyDistributors');
  });

});
