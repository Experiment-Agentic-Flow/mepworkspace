import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ContentLifecycleToolGridComponent } from './content-lifecycle-tool-grid.component';

describe('ContentLifecycleToolGridComponent', () => {
  let component: ContentLifecycleToolGridComponent;
  let fixture: ComponentFixture<ContentLifecycleToolGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ContentLifecycleToolGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContentLifecycleToolGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
