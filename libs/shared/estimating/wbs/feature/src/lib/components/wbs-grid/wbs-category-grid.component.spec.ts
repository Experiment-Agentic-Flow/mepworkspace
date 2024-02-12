import { TestBed } from '@angular/core/testing';
import { WbsCategoryGridComponent } from './wbs-category-grid.component';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';

describe('WbsGridComponent', () => {
  @Component({
    selector: 'mep-grid',
    standalone: true,
  })
  class MepGridComponentStub {}

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WbsCategoryGridComponent],
      declarations: [],
    }).compileComponents();
    TestBed.overrideComponent(WbsCategoryGridComponent, {
      set: {
        imports: [MepGridComponentStub],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WbsCategoryGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });
});
