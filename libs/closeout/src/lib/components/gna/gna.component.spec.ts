import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GnaComponent } from './gna.component';

describe('GnaComponent', () => {
  let component: GnaComponent;
  let fixture: ComponentFixture<GnaComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GnaComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GnaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
