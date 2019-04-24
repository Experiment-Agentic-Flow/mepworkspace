import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinallaborComponent } from './finallabor.component';

describe('FinallaborComponent', () => {
  let component: FinallaborComponent;
  let fixture: ComponentFixture<FinallaborComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinallaborComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinallaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
