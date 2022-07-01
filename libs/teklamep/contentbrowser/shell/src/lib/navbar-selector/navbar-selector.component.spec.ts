/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AptrinsicService } from '@hcworkspace/teklamep/shared/gainsight';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ContentBrowserFacade } from '../+state/content-browser.facade';

import { NavbarSelectorComponent } from './navbar-selector.component';

describe('NavbarSelectorComponent', () => {
  let component: NavbarSelectorComponent;
  let fixture: ComponentFixture<NavbarSelectorComponent>;
  let contentBrowserFacade: ContentBrowserFacade;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NavbarSelectorComponent],
      providers: [
        provideMockStore({}),
        {
          provide: AptrinsicService,
          useValue: {
            aptrinsicTrack: (param1, param2) => {},
          },
        },
      ],
    }).compileComponents();
    contentBrowserFacade = TestBed.inject(ContentBrowserFacade) as ContentBrowserFacade;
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
    spyOn(contentBrowserFacade, 'displayWarning').and.callFake(() => {});

    component.selectedIndex(index);

    expect(contentBrowserFacade.displayWarning).toHaveBeenCalledTimes(1);
    expect(component.selectedItem.emit).toHaveBeenCalledWith(index);
    expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledTimes(1);
  });
});
