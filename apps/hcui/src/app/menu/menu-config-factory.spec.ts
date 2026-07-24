import { inject, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';

import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';

import { MenuConfigFactory } from './menu-config-factory';
import { MenuEstimatesConfig } from './menu-estimates-config';
import { MenuHomeConfig } from './menu-home-config';
import { MenuProjectsConfig } from './menu-projects-config';
import { menuType } from './menu-type';

describe('MenuConfigFactory', () => {
  const menuConfigStub = <any>{
    get menuOptions$() {
      return EMPTY;
    },
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MenuConfigFactory,
        { provide: MenuEstimatesConfig, useFactory: () => menuConfigStub },
        { provide: MenuHomeConfig, useFactory: () => menuConfigStub },
        { provide: MenuProjectsConfig, useFactory: () => menuConfigStub },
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

    const menuEstimatesConfig = TestBed.inject(MenuEstimatesConfig);

    jest.spyOn(menuEstimatesConfig, 'menuOptions$', 'get').mockReturnValue(of(menuOptions));

    const subject = TestBed.inject(MenuConfigFactory);

    const emit = [];
    subject.getMenuOptions(menuType.home).subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(menuOptions);
  });

  it('should get the Estimates menu config when menu type is Estimates', () => {
    const menuOptions: MenuOptions = {
      menuTop: [],
      menuBottom: [],
    };

    const menuEstimatesConfig = TestBed.inject(MenuEstimatesConfig);

    jest.spyOn(menuEstimatesConfig, 'menuOptions$', 'get').mockReturnValue(of(menuOptions));
    const subject = TestBed.inject(MenuConfigFactory);

    const emit = [];
    subject.getMenuOptions(menuType.estimates).subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(menuOptions);
  });

  it('should get the Projects menu config when menu type is Projects', () => {
    const menuOptions: MenuOptions = {
      menuTop: [],
      menuBottom: [],
    };

    const menuProjectsConfig = TestBed.inject(MenuProjectsConfig);
    jest.spyOn(menuProjectsConfig, 'menuOptions$', 'get').mockReturnValue(of(menuOptions));
    const subject = TestBed.inject(MenuConfigFactory);

    const emit = [];
    subject.getMenuOptions(menuType.projects).subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(menuOptions);
  });
});
