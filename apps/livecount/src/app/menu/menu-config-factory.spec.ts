import { inject, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MenuConfigFactory } from './menu-config-factory';
import { MenuHomeConfig } from './menu-home-config';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { MenuJobsConfig } from './menu-jobs-config';
import { menuType } from './menu-type';

describe('MenuConfigFactory', () => {
  const menuConfigStub = <any>{
    getMenuItems() {},
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MenuConfigFactory,
        { provide: MenuHomeConfig, useFactory: () => menuConfigStub },
        { provide: MenuJobsConfig, useFactory: () => menuConfigStub },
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
    spyOn(menuHomeConfig, 'getMenuItems').and.returnValue(of(menuOptions));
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
    spyOn(menuJobsConfig, 'getMenuItems').and.returnValue(of(menuOptions));
    const subject = TestBed.inject(MenuConfigFactory);

    const emit = [];
    subject.getMenuOptions(menuType.jobs).subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(menuOptions);
  });
});
