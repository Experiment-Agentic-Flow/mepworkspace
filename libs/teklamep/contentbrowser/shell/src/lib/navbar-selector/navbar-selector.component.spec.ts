/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AptrinsicService } from '@hcworkspace/teklamep/shared/gainsight';

import { NavbarSelectorComponent } from './navbar-selector.component';

describe('NavbarSelectorComponent', () => {
  let component: NavbarSelectorComponent;
  let fixture: ComponentFixture<NavbarSelectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NavbarSelectorComponent],
      providers: [
        {
          provide: AptrinsicService,
          useValue: {
            aptrinsicTrack: (param1, param2) => {},
          },
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NavbarSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit on selection', () => {
    const index = 0;
    component.breadcrumbs = [{ name: 'someName' }];

    spyOn(component.selectedItem, 'emit');
    spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    component.selectedIndex(index);

    expect(component.selectedItem.emit).toHaveBeenCalledWith(index);
    expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledTimes(1);
  });
});
