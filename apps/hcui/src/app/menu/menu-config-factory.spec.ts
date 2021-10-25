import { inject, TestBed } from '@angular/core/testing';
import { HcuiMenuType } from '@hcworkspace/shared/navigation/model';
import { EMPTY, of } from 'rxjs';
import { MenuConfigFactory } from './menu-config-factory';
import { MenuEstimatesConfig } from './menu-estimates-config';
import { MenuHomeConfig } from './menu-home-config';
import { MenuOptions } from './menu-options';
import { MenuProjectsConfig } from './menu-projects-config';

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
    const menuOptions = new MenuOptions();
    menuOptions.menuTop = [];
    menuOptions.menuBottom = [];

    const menuEstimatesConfig = TestBed.inject(MenuEstimatesConfig);
    spyOnProperty(menuEstimatesConfig, 'menuOptions$').and.returnValue(of(menuOptions));
    const subject = TestBed.inject(MenuConfigFactory);

    const emit = [];
    subject.getMenuOptions(HcuiMenuType.Home).subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(menuOptions);
  });

  it('should get the Estimates menu config when menu type is Estimates', () => {
    const menuOptions = new MenuOptions();
    menuOptions.menuTop = [];
    menuOptions.menuBottom = [];

    const menuEstimatesConfig = TestBed.inject(MenuEstimatesConfig);
    spyOnProperty(menuEstimatesConfig, 'menuOptions$').and.returnValue(of(menuOptions));
    const subject = TestBed.inject(MenuConfigFactory);

    const emit = [];
    subject.getMenuOptions(HcuiMenuType.Estimates).subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(menuOptions);
  });

  it('should get the Projects menu config when menu type is Projects', () => {
    const menuOptions = new MenuOptions();
    menuOptions.menuTop = [];
    menuOptions.menuBottom = [];

    const menuProjectsConfig = TestBed.inject(MenuProjectsConfig);
    spyOnProperty(menuProjectsConfig, 'menuOptions$').and.returnValue(of(menuOptions));
    const subject = TestBed.inject(MenuConfigFactory);

    const emit = [];
    subject.getMenuOptions(HcuiMenuType.Projects).subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(menuOptions);
  });
});
