import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinallaborcalculatorComponent } from './finallaborcalculator.component';

describe('FinallaborcalculatorComponent', () => {
  let component: FinallaborcalculatorComponent;
  let fixture: ComponentFixture<FinallaborcalculatorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinallaborcalculatorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinallaborcalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
