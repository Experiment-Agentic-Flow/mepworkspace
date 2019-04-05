import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CostlibrariesComponent } from './costlibraries.component';
import { RouterTestingModule } from '@angular/router/testing';

describe('CostlibrariesComponent', () => {
  let component: CostlibrariesComponent;
  let fixture: ComponentFixture<CostlibrariesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CostlibrariesComponent ],
      imports:[ RouterTestingModule ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostlibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
