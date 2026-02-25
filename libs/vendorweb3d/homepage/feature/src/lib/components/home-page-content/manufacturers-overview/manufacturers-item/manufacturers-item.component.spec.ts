import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ManufacturersItemComponent } from './manufacturers-item.component';
import { By } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { ImageFallbackDirective, SkeletonImageLoaderComponent } from '@hcworkspace/vendorweb3d/shared/feature';

const manufacturerMock = {
  id: 1,
  name: 'ABB',
  alternativeName: 'ABB Alt',
  image: 'test-image-url',
};

describe('ManufacturersItemComponent', () => {
  let component: ManufacturersItemComponent;
  let fixture: ComponentFixture<ManufacturersItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule.forRoot([])],
      declarations: [ManufacturersItemComponent, ImageFallbackDirective, SkeletonImageLoaderComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ManufacturersItemComponent);
    component = fixture.componentInstance;
    component.manufacturer = manufacturerMock;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set image input property', () => {
    expect(component.manufacturer.image).toBe(manufacturerMock.image);
  });

  it('should render image with correct src attribute', () => {
    const imgElement = fixture.debugElement.query(By.css('img')).nativeElement;
    expect(imgElement.src).toContain(manufacturerMock.image);
  });

  it('should use alternativeName for image alt and title attributes', () => {
    const imgElement = fixture.debugElement.query(By.css('img')).nativeElement;
    expect(imgElement.alt).toBe(manufacturerMock.alternativeName);
    expect(imgElement.title).toBe(manufacturerMock.alternativeName);
  });
});
