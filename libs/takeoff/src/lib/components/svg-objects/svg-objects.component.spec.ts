import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SvgObjectsComponent } from './svg-objects.component';

describe('SvgObjectsComponent', () => {
  let component: SvgObjectsComponent;
  let fixture: ComponentFixture<SvgObjectsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SvgObjectsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SvgObjectsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
