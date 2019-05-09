import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BreaksystemComponent } from './breaksystem.component';

describe('BreaksystemComponent', () => {
  let component: BreaksystemComponent;
  let fixture: ComponentFixture<BreaksystemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BreaksystemComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreaksystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
