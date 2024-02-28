import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableDistanceUi } from './cable-distance.ui';

describe('CableDistanceUi', () => {
  let component: CableDistanceUi;
  let fixture: ComponentFixture<CableDistanceUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableDistanceUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CableDistanceUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
