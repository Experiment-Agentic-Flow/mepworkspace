import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomItemsOverviewComponent } from './custom-items-overview.component';

describe('CustomItemsOverviewComponent', () => {
  let component: CustomItemsOverviewComponent;
  let fixture: ComponentFixture<CustomItemsOverviewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CustomItemsOverviewComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
