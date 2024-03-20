import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableArrangementUi } from './cable-arrangement.ui';

describe('CableArrangementUi', () => {
  let component: CableArrangementUi;
  let fixture: ComponentFixture<CableArrangementUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableArrangementUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CableArrangementUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
