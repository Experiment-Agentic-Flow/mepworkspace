import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockModule } from 'ng-mocks';

import { AnnotationPropertiesComponent } from './annotation-properties.component';

describe('AnnotationPropertiesComponent', () => {
  let component: AnnotationPropertiesComponent;
  let fixture: ComponentFixture<AnnotationPropertiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoLocaleModule,
        TranslocoTestingModule,
        MockModule(SharedUserInterfaceMepSliderPanelModule)
      ],
      declarations: [AnnotationPropertiesComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationPropertiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('cancelForm', () => {
    it('onPanelClosed() should call cancelForm()', () => {
      const cancelFormSpy = spyOn(component, 'cancelForm').and.callThrough();
      component.onPanelClosed();
      fixture.detectChanges();
      expect(cancelFormSpy).toHaveBeenCalled();
    });

    it('cancelForm() should emit annotationPropertiesCancelled', () => {
      const annotationPropertiesCancelledSpy = spyOn(component.annotationPropertiesCancelled, 'emit');      
      component.cancelForm();
      fixture.detectChanges();
      expect(annotationPropertiesCancelledSpy).toHaveBeenCalled();
    });
  });
});
