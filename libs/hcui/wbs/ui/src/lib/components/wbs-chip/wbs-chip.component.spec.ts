import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsChipComponent } from './wbs-chip.component';

describe('WbsChipComponent', () => {
  let component: WbsChipComponent;
  let fixture: ComponentFixture<WbsChipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WbsChipComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsChipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
