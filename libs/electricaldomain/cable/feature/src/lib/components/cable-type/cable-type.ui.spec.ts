import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTypeUi } from './cable-type.ui';

describe('CableTypeUi', () => {
  let component: CableTypeUi;
  let fixture: ComponentFixture<CableTypeUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableTypeUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CableTypeUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
