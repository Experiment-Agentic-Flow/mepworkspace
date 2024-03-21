import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableParallelCablesUi } from './cable-parallel-cables.ui';

describe('CableParallelCablesUi', () => {
  let component: CableParallelCablesUi;
  let fixture: ComponentFixture<CableParallelCablesUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableParallelCablesUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CableParallelCablesUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
