import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ContentLifecycleRequestComponent } from './content-lifecycle-request.component';

describe('ContentLifecycleRequestComponent', () => {
  let component: ContentLifecycleRequestComponent;
  let fixture: ComponentFixture<ContentLifecycleRequestComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ContentLifecycleRequestComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContentLifecycleRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
