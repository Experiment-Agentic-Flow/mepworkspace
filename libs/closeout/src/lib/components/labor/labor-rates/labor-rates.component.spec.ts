import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LaborRatesComponent } from './labor-rates.component';

describe('LaborRatesComponent', () => {
  let component: LaborRatesComponent;
  let fixture: ComponentFixture<LaborRatesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LaborRatesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LaborRatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
