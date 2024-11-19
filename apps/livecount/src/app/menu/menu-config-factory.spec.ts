import { inject, TestBed } from '@angular/core/testing';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { MenuConfigFactory } from './menu-config-factory';
import { MenuHomeConfig } from './menu-home-config';
import { MenuJobsConfig } from './menu-jobs-config';
import { MenuProjectsConfig } from './menu-projects-config';
import { menuType } from './menu-type';

describe('MenuConfigFactory', () => {
  let menuHomeConfig: MenuHomeConfig;
  let menuJobsConfig: MenuJobsConfig;
  let menuProjectsConfig: MenuProjectsConfig;

  beforeEach(() => {
    menuHomeConfig = MockService(MenuHomeConfig);
    menuJobsConfig = MockService(MenuJobsConfig);
    menuProjectsConfig = MockService(MenuProjectsConfig);

    TestBed.configureTestingModule({
      providers: [
        MenuConfigFactory,
        { provide: MenuHomeConfig, useValue: menuHomeConfig },
        { provide: MenuJobsConfig, useValue: menuJobsConfig },
        { provide: MenuProjectsConfig, useValue: menuProjectsConfig },
      ],
    });
  });

  it('should create', inject([MenuConfigFactory], (service: MenuConfigFactory) => {
    expect(service).toBeTruthy();
  }));

  it('should get the Home menu config when menu type is Home', () => {
    const menuOptions: MenuOptions = {
      menuTop: [],
      menuBottom: [],
    };
    menuOptions.menuTop = [];
    menuOptions.menuBottom = [];

    const menuHomeConfig = TestBed.inject(MenuHomeConfig);
    jest.spyOn(menuHomeConfig, 'getMenuItems').mockReturnValue(of(menuOptions));
    const subject = TestBed.inject(MenuConfigFactory);

    const emit = [];
    subject.getMenuOptions(menuType.home).subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(menuOptions);
  });

  it('should get the Jobs menu config when menu type is Jobs', () => {
    const menuOptions: MenuOptions = {
      menuTop: [],
      menuBottom: [],
    };

    const menuJobsConfig = TestBed.inject(MenuJobsConfig);
    jest.spyOn(menuJobsConfig, 'getMenuItems').mockReturnValue(of(menuOptions));
    const subject = TestBed.inject(MenuConfigFactory);

    const emit = [];
    subject.getMenuOptions(menuType.jobs).subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(menuOptions);
  });

  it('should get the Projects menu config when menu type is Projects', () => {
    const menuOptions: MenuOptions = {
      menuTop: [],
      menuBottom: [],
    };

    const menuProjectsConfig = TestBed.inject(MenuProjectsConfig);
    const getMenuItemsSpy = jest.spyOn(menuProjectsConfig, 'getMenuItems').mockReturnValue(of(menuOptions));
    const subject = TestBed.inject(MenuConfigFactory);

    const emit = [];
    subject.getMenuOptions(menuType.projects).subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(menuOptions);
    expect(getMenuItemsSpy).toHaveBeenCalledTimes(1);
  });
});
