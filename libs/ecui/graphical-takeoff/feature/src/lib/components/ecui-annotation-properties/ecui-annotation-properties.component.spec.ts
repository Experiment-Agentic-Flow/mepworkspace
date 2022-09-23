import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffCalculatorComponent } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';

import { EcuiAnnotationPropertiesComponent } from './ecui-annotation-properties.component';

describe('EcuiAnnotationPropertiesComponent', () => {
  let component: EcuiAnnotationPropertiesComponent;
  let fixture: ComponentFixture<EcuiAnnotationPropertiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [
        EcuiAnnotationPropertiesComponent,
        MockComponent(SliderPanelComponent),
        MockComponent(TakeoffCalculatorComponent),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EcuiAnnotationPropertiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onPanelClosed() should emit annotationPropertiesCancelled', () => {
    const annotationPropertiesCancelledSpy = spyOn(component.annotationPropertiesCancelled, 'emit');
    component.onPanelClosed();
    fixture.detectChanges();

    expect(component.isOpen).toBeFalsy();
    expect(annotationPropertiesCancelledSpy).toHaveBeenCalled();
  });
});
