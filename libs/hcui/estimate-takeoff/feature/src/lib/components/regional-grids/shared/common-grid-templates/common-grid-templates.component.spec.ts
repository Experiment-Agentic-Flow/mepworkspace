import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CommonGridTemplatesComponent } from './common-grid-templates.component';

describe('CommonGridTemplatesComponent', () => {
  let component: CommonGridTemplatesComponent;
  let fixture: ComponentFixture<CommonGridTemplatesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CommonGridTemplatesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CommonGridTemplatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
