import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ParentnavComponent } from './parentnav.component';

describe('ParentnavComponent', () => {
  let component: ParentnavComponent;
  let fixture: ComponentFixture<ParentnavComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ParentnavComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ParentnavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
