import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedsystemsComponent } from './seedsystems.component';

describe('SeedsystemsComponent', () => {
  let component: SeedsystemsComponent;
  let fixture: ComponentFixture<SeedsystemsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SeedsystemsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SeedsystemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
