import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManufacturersListComponent } from './manufacturers-list.component';

import {
  manufacturersTitleText,
  manufacturersTitleIcon,
  manufacturersLinkText,
  manufacturersLinkIcon
} from '@hcworkspace/vendorweb3d/homepage/model';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('ManufacturersListComponent', () => {
  let component: ManufacturersListComponent;
  let fixture: ComponentFixture<ManufacturersListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ManufacturersListComponent
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ManufacturersListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct title text', () => {
    expect(component.titleText).toBe(manufacturersTitleText);
  });

  it('should have correct title icon', () => {
    expect(component.titleIcon).toBe(manufacturersTitleIcon);
  });

  it('should have correct link text', () => {
    expect(component.linkText).toBe(manufacturersLinkText);
  });

  it('should have correct link icon', () => {
    expect(component.linkIcon).toBe(manufacturersLinkIcon);
  });
});
