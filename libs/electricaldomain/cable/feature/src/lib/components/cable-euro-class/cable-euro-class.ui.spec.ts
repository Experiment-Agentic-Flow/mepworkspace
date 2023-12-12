import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableEuroClassUi } from './cable-euro-class.ui';

describe('CableEuroClassUi', () => {
  let component: CableEuroClassUi;
  let fixture: ComponentFixture<CableEuroClassUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableEuroClassUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CableEuroClassUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
