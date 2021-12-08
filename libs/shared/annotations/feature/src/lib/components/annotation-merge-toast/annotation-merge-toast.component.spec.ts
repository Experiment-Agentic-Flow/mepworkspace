import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import {ToastNotificationComponent} from "@hcworkspace/shared/user-interface/mep-toast"

import { AnnotationMergeToastComponent } from './annotation-merge-toast.component';

describe('AnnotationMergeToastComponent', () => {
  let component: AnnotationMergeToastComponent;
  let fixture: ComponentFixture<AnnotationMergeToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AnnotationMergeToastComponent, MockComponent(ToastNotificationComponent)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationMergeToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onToastCancelled', () => {
    it('should emit mergeToastCancelled', () => {
      const cancelSpy = spyOn(component.mergeToastCancelled, 'emit');
      component.onToastCancelled();
      expect(cancelSpy).toHaveBeenCalled();
    });
  });
});
