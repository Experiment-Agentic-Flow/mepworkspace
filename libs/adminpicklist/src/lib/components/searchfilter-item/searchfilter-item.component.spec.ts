import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchfilterItemComponent } from './searchfilter-item.component';

describe('SearchfilterItemComponent', () => {
  let component: SearchfilterItemComponent;
  let fixture: ComponentFixture<SearchfilterItemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SearchfilterItemComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchfilterItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
