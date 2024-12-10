import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsSelectComponent } from './wbs-select.component';

describe('WbsSelectComponent', () => {
  let component: WbsSelectComponent;
  let fixture: ComponentFixture<WbsSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WbsSelectComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WbsSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
