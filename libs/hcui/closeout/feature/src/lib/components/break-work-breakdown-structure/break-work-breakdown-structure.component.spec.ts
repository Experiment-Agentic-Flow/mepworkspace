import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BreakWorkBreakdownStructureComponent } from './break-work-breakdown-structure.component';

describe('BreakWorkBreakdownStructureComponent', () => {
  let component: BreakWorkBreakdownStructureComponent;
  let fixture: ComponentFixture<BreakWorkBreakdownStructureComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BreakWorkBreakdownStructureComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
