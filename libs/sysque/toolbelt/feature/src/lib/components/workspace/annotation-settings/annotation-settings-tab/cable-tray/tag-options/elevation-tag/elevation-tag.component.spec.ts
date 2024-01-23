import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElevationTagComponent } from './elevation-tag.component';

describe('ElevationTagComponent', () => {
  let component: ElevationTagComponent;
  let fixture: ComponentFixture<ElevationTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ElevationTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ElevationTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
