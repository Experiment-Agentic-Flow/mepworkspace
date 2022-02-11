import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastNotificationComponent } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';

import { AnnotationSplitToastComponent } from './annotation-split-toast.component';

describe('AnnotationSplitToastComponent', () => {
  let component: AnnotationSplitToastComponent;
  let fixture: ComponentFixture<AnnotationSplitToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ AnnotationSplitToastComponent, MockComponent(ToastNotificationComponent) ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationSplitToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onToastCancelled', () => {
    it('should emit splitToastCancelled', () => {
      const cancelSpy = spyOn(component.splitToastCancelled, 'emit');
      component.onToastCancelled();
      expect(cancelSpy).toHaveBeenCalled();
    });
  });
});
