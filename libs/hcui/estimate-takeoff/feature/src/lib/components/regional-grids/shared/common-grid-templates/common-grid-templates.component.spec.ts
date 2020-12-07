import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonGridTemplatesComponent } from './common-grid-templates.component';

describe('CommonGridTemplatesComponent', () => {
  let component: CommonGridTemplatesComponent;
  let fixture: ComponentFixture<CommonGridTemplatesComponent>;

  beforeEach(async(() => {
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
