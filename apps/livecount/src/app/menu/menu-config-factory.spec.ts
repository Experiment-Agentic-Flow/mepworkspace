import { inject, TestBed } from '@angular/core/testing';
import { LiveCountMenuType } from '@hcworkspace/shared/navigation/model';
import { EMPTY, of } from 'rxjs';
import { MenuConfigFactory } from './menu-config-factory';
import { MenuHomeConfig } from './menu-home-config';
import { MenuOptions } from '@hcworkspace/shared/navigation/model';
import { MenuJobsConfig } from './menu-jobs-config';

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
    spyOnProperty(menuHomeConfig, 'menuOptions$').and.returnValue(of(menuOptions));
    const subject = TestBed.inject(MenuConfigFactory);

    const emit = [];
    subject.getMenuOptions(LiveCountMenuType.Home).subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(menuOptions);
  });

  it('should get the Jobs menu config when menu type is Jobs', () => {
    const menuOptions: MenuOptions = {
      menuTop: [],
      menuBottom: [],
    };

    const menuJobsConfig = TestBed.inject(MenuJobsConfig);
    spyOnProperty(menuJobsConfig, 'menuOptions$').and.returnValue(of(menuOptions));
    const subject = TestBed.inject(MenuConfigFactory);

    const emit = [];
    subject.getMenuOptions(LiveCountMenuType.Jobs).subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(menuOptions);
  });
});
