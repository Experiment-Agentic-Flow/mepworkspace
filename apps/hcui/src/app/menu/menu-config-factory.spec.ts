import { length1 } from './../../../../../libs/teklamep/shared/data-access-msds/src/lib/services/msds.attributes';
/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { Menu } from './menu';
import { MenuConfigFactory } from './menu-config-factory';
import { MenuEstimatesConfig } from './menu-estimates-config';
import { MenuHomeConfig } from './menu-home-config';;
import { MenuOptions } from './menu-options';
import { MenuType } from '@hcworkspace/data-models/estimate-models';

describe('MenuConfigFactory', () => {
  const menuEstimatesConfig = <any>{
    get menuOptions$() {
      return EMPTY;
    },
  }
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MenuConfigFactory,
        { provide: MenuEstimatesConfig, useFactory: () => menuEstimatesConfig},
        { provide: MenuHomeConfig, useFactory: () => menuEstimatesConfig},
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
    subject.getMenuOptions(MenuType.Home).subscribe((result) => emit.push(result));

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
    subject.getMenuOptions(MenuType.Estimates).subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(menuOptions);
  });

});
