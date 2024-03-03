import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { NothingToSearchForComponent } from './nothing-to-search-for.component';

describe('NothingToSearchForComponent', () => {
  let component: NothingToSearchForComponent;
  let fixture: ComponentFixture<NothingToSearchForComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [NothingToSearchForComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NothingToSearchForComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
