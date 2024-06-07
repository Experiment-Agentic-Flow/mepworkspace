import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapQuantitiesComponent } from './map-quantities.component';

describe('MapQuantitiesComponent', () => {
  let component: MapQuantitiesComponent;
  let fixture: ComponentFixture<MapQuantitiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapQuantitiesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MapQuantitiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
