import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManufacturersItemComponent } from './manufacturers-item.component';
import { By } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { ImageFallbackDirective, SkeletonImageLoaderComponent } from '@hcworkspace/vendorweb3d/shared/feature';

const testImage = 'test-image-url';
describe('ManufacturersItemComponent', () => {
  let component: ManufacturersItemComponent;
  let fixture: ComponentFixture<ManufacturersItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule.forRoot([])],
      declarations: [ManufacturersItemComponent, ImageFallbackDirective, SkeletonImageLoaderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ManufacturersItemComponent);
    component = fixture.componentInstance;
    component.image = testImage;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set image input property', () => {
    expect(component.image).toBe(testImage);
  });

  it('should render image with correct src attribute', () => {
    const imgElement = fixture.debugElement.query(By.css('img')).nativeElement;
    expect(imgElement.src).toContain(testImage);
  });
});
