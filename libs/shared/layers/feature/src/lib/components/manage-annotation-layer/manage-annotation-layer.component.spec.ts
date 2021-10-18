import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ManageAnnotationLayerComponent } from './manage-annotation-layer.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { BehaviorSubject, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Component, Directive, Input } from '@angular/core';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MockComponent } from 'ng-mocks';

@Component({ selector: 'mep-grid', template: '' })
class GridStub {
  @Input() gridOptions: null;
}

@Directive({ selector: '[cdkTrapFocus]' })
class CdkTrapFocusStubDirective {
  @Input() cdkTrapFocus;
}

describe('ManageAnnotationLayerComponent', () => {
  let component: ManageAnnotationLayerComponent;
  let fixture: ComponentFixture<ManageAnnotationLayerComponent>;

  const stateServiceStub = {
    toggleManageLayerSlider$: of(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      declarations: [
        ManageAnnotationLayerComponent,
        SliderPanelComponent,
        MockComponent(SpinnerDirective),
        GridStub,
        CdkTrapFocusStubDirective,
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageAnnotationLayerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close the opened slider when user clicks on cancel', () => {
    const stateServiceStub: StateService = TestBed.inject(StateService);
    stateServiceStub.toggleManageLayerSlider$ = new BehaviorSubject<boolean>(true);
    fixture.detectChanges();

    component.onCancel();

    const results = [];
    stateServiceStub.toggleManageLayerSlider$.subscribe((value) => {
      results.push(value);
    });

    expect(results.length).toBe(1);
    expect(results[0]).toEqual(false);
  })
});
