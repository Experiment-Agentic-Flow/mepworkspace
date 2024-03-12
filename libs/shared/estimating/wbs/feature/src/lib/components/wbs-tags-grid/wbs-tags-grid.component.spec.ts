import { TestBed } from '@angular/core/testing';
import { WbsTagsGridComponent } from './wbs-tags-grid.component';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';

describe('WbsTagsGridComponent', () => {
  @Component({
    selector: 'mep-grid',
    standalone: true,
  })
  class MepGridComponentStub {}

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WbsTagsGridComponent],
      declarations: [],
    }).compileComponents();
    TestBed.overrideComponent(WbsTagsGridComponent, {
      set: {
        imports: [MepGridComponentStub],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WbsTagsGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });
});
