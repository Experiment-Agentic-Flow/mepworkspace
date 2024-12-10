import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsTagSelectComponent } from './wbs-tag-select.component';

describe('WbsTagSelectComponent', () => {
  let component: WbsTagSelectComponent;
  let fixture: ComponentFixture<WbsTagSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WbsTagSelectComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WbsTagSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
