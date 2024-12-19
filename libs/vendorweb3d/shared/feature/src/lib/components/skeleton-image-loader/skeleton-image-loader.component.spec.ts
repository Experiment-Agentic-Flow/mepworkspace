import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkeletonImageLoaderComponent } from './skeleton-image-loader.component';

describe('ProductPopupFilesComponent', () => {
  let component: SkeletonImageLoaderComponent;
  let fixture: ComponentFixture<SkeletonImageLoaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SkeletonImageLoaderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SkeletonImageLoaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
