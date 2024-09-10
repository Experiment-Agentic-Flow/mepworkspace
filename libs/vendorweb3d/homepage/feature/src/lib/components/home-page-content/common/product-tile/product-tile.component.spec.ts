import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductTileComponent } from './product-tile.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { productTileLinkIcon, productTileLinkText } from '@hcworkspace/vendorweb3d/homepage/model';
import { By } from '@angular/platform-browser';

const productMock = {
    name: '261GSLKTNS1-ED-L1-B4 Pressure Transmitter MPT',
    manufacturer: 'ABB',
    productLine: 'SS Pressure Transmitter',
    image: '/assets/images/latest-products/Pressure.png'
  };

describe('ProductTileComponent', () => {
  let component: ProductTileComponent;
  let fixture: ComponentFixture<ProductTileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ProductTileComponent
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductTileComponent);
    component = fixture.componentInstance;
    component.product = productMock;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set product input property', () => {
    expect(component.product).toBe(productMock);
  });

  it('should have correct link text', () => {
    expect(component.linkText).toBe(productTileLinkText);
  });

  it('should have correct link icon', () => {
    expect(component.linkIcon).toBe(productTileLinkIcon);
  });

  it('should render image with correct src attribute', () => {
    const imgElement = fixture.debugElement.query(By.css('img')).nativeElement;
    expect(imgElement.src).toContain(productMock.image);
  });

  it('should render category name', () => {
    const nameElement = fixture.debugElement.query(By.css('.product-name')).nativeElement;
    expect(nameElement.textContent).toBe(productMock.name);
  });

  it('should render manufacturer name', () => {
    const nameElement = fixture.debugElement.query(By.css('.product-manufacturer span')).nativeElement;
    expect(nameElement.textContent).toBe(productMock.manufacturer);
  });

  it('should render product line name', () => {
    const nameElement = fixture.debugElement.query(By.css('.product-line span')).nativeElement;
    expect(nameElement.textContent).toBe(productMock.productLine);
  });
});
