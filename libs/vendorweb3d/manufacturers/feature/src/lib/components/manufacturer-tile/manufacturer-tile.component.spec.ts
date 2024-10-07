import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManufacturerTileComponent } from './manufacturer-tile.component';

describe('ManufacturerTileComponent', () => {
  let component: ManufacturerTileComponent;
  let fixture: ComponentFixture<ManufacturerTileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManufacturerTileComponent],
      providers: [],
    }).compileComponents();

    fixture = TestBed.createComponent(ManufacturerTileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
