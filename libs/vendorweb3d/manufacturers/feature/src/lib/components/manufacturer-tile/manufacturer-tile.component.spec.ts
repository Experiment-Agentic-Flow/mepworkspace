import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ManufacturerTileComponent } from './manufacturer-tile.component';
import { RouterModule } from '@angular/router';
import { ImageFallbackDirective } from '@hcworkspace/vendorweb3d/shared/feature';
import { By } from '@angular/platform-browser';

const manufacturerMock = {
  id: 1,
  name: 'ABB',
  alternativeName: 'ABB Alt',
  image: 'test-image-url',
};

describe('ManufacturerTileComponent', () => {
  let component: ManufacturerTileComponent;
  let fixture: ComponentFixture<ManufacturerTileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManufacturerTileComponent, ImageFallbackDirective],
      imports: [RouterModule.forRoot([])],
      providers: [
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ManufacturerTileComponent);
    component = fixture.componentInstance;
    component.manufacturer = manufacturerMock;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display alternativeName in the manufacturer name element', () => {
    const nameEl = fixture.debugElement.query(By.css('.manufacturer-name')).nativeElement;
    expect(nameEl.textContent.trim()).toBe(manufacturerMock.alternativeName);
  });

  it('should use alternativeName for image alt attribute', () => {
    const imgEl = fixture.debugElement.query(By.css('img')).nativeElement;
    expect(imgEl.alt).toBe(manufacturerMock.alternativeName);
  });
});
