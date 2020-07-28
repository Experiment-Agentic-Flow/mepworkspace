import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { NavigationSidebarComponent } from './navigation-sidebar.component';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AreaType } from 'libs/item-manager/src/lib/models/area-type';

describe('NavigationSidebarComponent', () => {
  let component: NavigationSidebarComponent;
  let fixture: ComponentFixture<NavigationSidebarComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} }
      ],
      declarations: [NavigationSidebarComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NavigationSidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit selectedArea on selectActiveArea', () => {
    let emitSpy = spyOn(component.itemSelected, 'emit');
    let selectedArea = AreaType.ItemLibrary;

    component.selectActiveArea(selectedArea);

    expect(emitSpy).toHaveBeenCalledWith(selectedArea);
  });
});
