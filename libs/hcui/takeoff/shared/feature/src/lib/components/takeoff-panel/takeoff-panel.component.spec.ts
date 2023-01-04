import { By } from '@angular/platform-browser';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TakeoffPanelComponent } from './takeoff-panel.component';
import { TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffMeasureComponent } from '../takeoff-measure/takeoff-measure.component';

describe('TakeoffPanelComponent', () => {
  const sharedTakeoffPanelFacade = MockService(TakeoffPanelFacade, {
    isTakeoffPanelOpen$: of(true),
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
      declarations: [
        TakeoffPanelComponent,
        SliderPanelComponent,
        MockComponent(TakeoffMeasureComponent),
      ],
      providers: [
        { provide: TakeoffPanelFacade, useFactory: () => sharedTakeoffPanelFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should subscribe to the status of if the panel should be open or closed', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = false;
      fixture.detectChanges();

      expect(component.isOpen).toEqual(true);
    });
  });

  describe('onPanelCloseClicked', () => {
    beforeEach(() => {
      spyOn(sharedTakeoffPanelFacade, 'takeoffPanelClosed').and.returnValue();
    });
    it('should close the panel and stop the busy indicator and set the panel to closed in state', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      component.showBusy = true;

      component.onPanelCloseClicked();

      expect(component.isOpen).toEqual(false);
      expect(component.showBusy).toEqual(false);
      expect(sharedTakeoffPanelFacade.takeoffPanelClosed).toHaveBeenCalled();
    });
  });

  describe('onCancelButtonClicked', () => {
    beforeEach(() => {
      spyOn(sharedTakeoffPanelFacade, 'takeoffPanelClosed').and.returnValue();
    });
    it('should close the panel and stop the busy indicator and set the panel to closed in state and emit cancel clicked event', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      component.showBusy = true;
      spyOn(component.cancelClicked, 'emit');

      component.onCancelButtonClicked();

      expect(component.isOpen).toEqual(false);
      expect(component.showBusy).toEqual(false);
      expect(sharedTakeoffPanelFacade.takeoffPanelClosed).toHaveBeenCalled();
      expect(component.cancelClicked.emit).toHaveBeenCalled();
    });
  });

  describe('Cancel button pressed', () => {
    it('should call onCancelButtonClicked', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'onCancelButtonClicked');
      fixture.detectChanges();
      component.isOpen = true;
      component.showBusy = false;
      const cancelButton = fixture.debugElement.query(By.css('#cancelButton')).nativeElement as HTMLButtonElement;

      cancelButton.click();

      expect(component.onCancelButtonClicked).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    beforeEach(() => {
      spyOn(sharedTakeoffPanelFacade, 'takeoffPanelClosed').and.returnValue();
    });

    it('should set the takeoff panel to closed when component destroyed', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;

      component.ngOnDestroy();

      expect(sharedTakeoffPanelFacade.takeoffPanelClosed).toHaveBeenCalled();
    });
  });
});
