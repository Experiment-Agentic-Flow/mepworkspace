import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { BeginYourSearchComponent } from './begin-your-search.component';

describe('BeginYourSearchComponent', () => {
  let component: BeginYourSearchComponent;
  let fixture: ComponentFixture<BeginYourSearchComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ BeginYourSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BeginYourSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
