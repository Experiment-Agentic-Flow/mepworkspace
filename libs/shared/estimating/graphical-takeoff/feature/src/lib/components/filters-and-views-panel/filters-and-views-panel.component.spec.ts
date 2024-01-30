import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockDirective } from 'ng-mocks';
import { FiltersAndViewsPanelComponent } from './filters-and-views-panel.component';

describe('FiltersAndViewsPanelComponent', () => {
  let component: FiltersAndViewsPanelComponent;
  let fixture: ComponentFixture<FiltersAndViewsPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [
        FiltersAndViewsPanelComponent,
        SliderPanelComponent,
        MockDirective(CdkTrapFocus),
        MockDirective(SpinnerDirective),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FiltersAndViewsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCancelCurrentTakeoff', () => {
    it('should cancel the current takeoff', () => {
      spyOn(component.cancelTakeoff, 'emit');
      component.onCancelCurrentTakeoff('test');
      expect(component.cancelTakeoff.emit).toHaveBeenCalled();
    });
  });

  describe('onFilterAndViewsPanelClose', () => {
    it(`should set isFilterAndViewsPanelOpen to false and emit onFilterAndViewsPanelClose`, () => {
      const onFilterAndViewsPanelCloseSpy = spyOn(component.onFilterAndViewsPanelClose, 'emit');
      component.isFilterAndViewsPanelOpen = true;

      component.filterAndViewsPanelClose();

      expect(onFilterAndViewsPanelCloseSpy).toHaveBeenCalled();
      expect(component.isFilterAndViewsPanelOpen).toBe(false);
    });
  });
});
