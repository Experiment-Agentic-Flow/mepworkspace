import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableSupportUi } from './cable-support.ui';

describe('CableSupportUi', () => {
  let component: CableSupportUi;
  let fixture: ComponentFixture<CableSupportUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableSupportUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CableSupportUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
