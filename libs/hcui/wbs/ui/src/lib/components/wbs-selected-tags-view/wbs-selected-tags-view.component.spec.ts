import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsSelectedTagsViewComponent } from './wbs-selected-tags-view.component';

describe('WbsSelectedTagsViewComponent', () => {
  let component: WbsSelectedTagsViewComponent;
  let fixture: ComponentFixture<WbsSelectedTagsViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WbsSelectedTagsViewComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsSelectedTagsViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
