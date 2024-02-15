import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTrayElevationTagComponent } from './cable-tray-elevation-tag.component';

describe('CableTrayElevationTagComponent', () => {
  let component: CableTrayElevationTagComponent;
  let fixture: ComponentFixture<CableTrayElevationTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableTrayElevationTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableTrayElevationTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
