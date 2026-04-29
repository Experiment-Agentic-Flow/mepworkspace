import { inject, TestBed } from '@angular/core/testing';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { EMPTY, of } from 'rxjs';
import { MenuConfigFactory } from './menu-config-factory';
import { MenuHomeConfig } from './menu-home-config';
import { menuType } from './menu-type';

describe('MenuConfigFactory', () => {
  const menuConfigStub = <any>{
    get menuOptions$() {
      return EMPTY;
    },
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MenuConfigFactory, { provide: MenuHomeConfig, useFactory: () => menuConfigStub }],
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
    jest.spyOn(menuHomeConfig, 'menuOptions$', 'get').mockReturnValue(of(menuOptions));
    const subject = TestBed.inject(MenuConfigFactory);

    const emit = [];
    subject.getMenuOptions(menuType.home).subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(menuOptions);
  });

  it('should return undefined when menu type is not Home', () => {
    const subject = TestBed.inject(MenuConfigFactory);

    const result = subject.getMenuOptions('details');

    expect(result).toBeUndefined();
  });
});
