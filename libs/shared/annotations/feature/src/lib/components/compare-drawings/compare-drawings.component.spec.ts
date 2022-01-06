import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompareDrawingsComponent } from './compare-drawings.component';

describe('CompareDrawingsComponent', () => {
  let component: CompareDrawingsComponent;
  let fixture: ComponentFixture<CompareDrawingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompareDrawingsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CompareDrawingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
