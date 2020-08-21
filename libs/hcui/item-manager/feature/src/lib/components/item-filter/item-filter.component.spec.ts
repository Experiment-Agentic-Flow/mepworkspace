import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemFilterComponent } from './item-filter.component';

describe('ItemFilterComponent', () => {

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ItemFilterComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('setActiveFilter', () => {
    it('filterSelected should emit the selectedFilter string', () => {
      const fixture = TestBed.createComponent(ItemFilterComponent);
      const component = fixture.componentInstance;

      component.filterSelected.emit = jasmine.createSpy('emit');

      component.setActiveFilter('test filter');

      expect(component.filterSelected.emit).toHaveBeenCalledWith("test filter");
    });
  

  });

});
