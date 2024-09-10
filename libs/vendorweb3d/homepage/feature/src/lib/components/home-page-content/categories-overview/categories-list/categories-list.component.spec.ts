import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoriesListComponent } from './categories-list.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import {
  categoriesData, categoriesLinkIcon, categoriesLinkText, categoriesTitleIcon, categoriesTitleText
} from '@hcworkspace/vendorweb3d/homepage/model';

describe('CategoriesListComponent', () => {
  let component: CategoriesListComponent;
  let fixture: ComponentFixture<CategoriesListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        CategoriesListComponent
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoriesListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct title text', () => {
    expect(component.titleText).toBe(categoriesTitleText);
  });

  it('should have correct title icon', () => {
    expect(component.titleIcon).toBe(categoriesTitleIcon);
  });

  it('should have correct link text', () => {
    expect(component.linkText).toBe(categoriesLinkText);
  });

  it('should have correct link icon', () => {
    expect(component.linkIcon).toBe(categoriesLinkIcon);
  });

  it('should have correct categories list data', () => {
    expect(component.categories).toBe(categoriesData);
  });
});
