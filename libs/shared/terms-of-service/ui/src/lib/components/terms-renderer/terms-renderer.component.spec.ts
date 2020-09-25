import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TermsRendererComponent } from './terms-renderer.component';

describe('TermsRendererComponent', () => {
  let component: TermsRendererComponent;
  let fixture: ComponentFixture<TermsRendererComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TermsRendererComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TermsRendererComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
