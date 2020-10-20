import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SitesDummyComponent } from './sites-dummy.component';

describe('SitesDummyComponent', () => {
  let component: SitesDummyComponent;
  let fixture: ComponentFixture<SitesDummyComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SitesDummyComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SitesDummyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
