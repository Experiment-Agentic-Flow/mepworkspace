import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ManufacturerTileComponent } from './manufacturer-tile.component';
import { RouterModule } from '@angular/router';
import { ImageFallbackDirective } from '@hcworkspace/vendorweb3d/shared/feature';

const manufacturerMock = {
  id: 1,
  name: 'ABB',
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
});
