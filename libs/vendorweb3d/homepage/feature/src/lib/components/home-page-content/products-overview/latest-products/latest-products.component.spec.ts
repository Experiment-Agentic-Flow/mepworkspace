import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LatestProductsComponent } from './latest-products.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import {
   productsData, productsLinkIcon, productsLinkText, productsTitleIcon, productsTitleText,
} from '@hcworkspace/vendorweb3d/homepage/model';

describe('LatestProductsComponent', () => {
  let component: LatestProductsComponent;
  let fixture: ComponentFixture<LatestProductsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        LatestProductsComponent
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(LatestProductsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct title text', () => {
    expect(component.titleText).toBe(productsTitleText);
  });

  it('should have correct title icon', () => {
    expect(component.titleIcon).toBe(productsTitleIcon);
  });

  it('should have correct link text', () => {
    expect(component.linkText).toBe(productsLinkText);
  });

  it('should have correct link icon', () => {
    expect(component.linkIcon).toBe(productsLinkIcon);
  });

  it('should have correct products list data', () => {
    expect(component.products).toBe(productsData);
  });
});
