import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ConvertedDrawingStatus } from '@hcworkspace/shared/estimating/drawings/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoDirective, TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopoverModule } from 'devextreme-angular';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { DrawingConversionSummaryComponent } from '../drawings-conversion-summary/drawing-conversion-summary.component';
import { DrawingsConvertedProgressComponent } from './drawings-converted-progress.component';

describe('DrawingsConvertedProgressComponent', () => {
  let component: DrawingsConvertedProgressComponent;
  let fixture: ComponentFixture<DrawingsConvertedProgressComponent>;
  let drawingsFacade: DrawingsFacade;
  let toastService: MepToastService;
  let drawingsConverted$: Subject<ConvertedDrawingStatus[]>;
  let totalDrawingsToConvert$: Subject<number>;

  beforeEach(async () => {
    drawingsConverted$ = new Subject<ConvertedDrawingStatus[]>();
    totalDrawingsToConvert$ = new Subject<number>();

    drawingsFacade = MockService(DrawingsFacade, {
      drawingsConverted$,
      totalDrawingsToConvert$,
      resetTotalDrawingsToConvert: jest.fn(),
      dismissFailedConversionSummary: jest.fn(),
    });
    toastService = MockService(MepToastService, {
      success: jest.fn(),
      error: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        DrawingsConvertedProgressComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: MepToastService, useValue: toastService },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(DrawingsConvertedProgressComponent, {
        set: {
          imports: [TranslocoDirective, MockComponent(DrawingConversionSummaryComponent), MockModule(DxPopoverModule)],
        },
      })
      .compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsConvertedProgressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('Set drawingsToUpload', () => {
    it('should set the progress on the progress indicator based on a percentage of the amount of drawings completed', () => {
      createComponent();
      component.drawingsToUpload.set(10);

      expect(component.currentProgressStyle()).toBe('conic-gradient(#0063A3 0deg, #ededed 0deg)');
    });
  });

  describe('Set drawingsUploaded', () => {
    it('should set the progress on the progress indicator based on a percentage of the amount of drawings completed', () => {
      createComponent();
      component.drawingsToUpload.set(10);
      component.drawingsUploaded.set(5);

      expect(component.currentProgressStyle()).toBe('conic-gradient(#0063A3 180deg, #ededed 0deg)');
    });
  });

  it('should show the progress indicator when drawings are queued for conversion', () => {
    createComponent();

    totalDrawingsToConvert$.next(2);

    expect(component.drawingsToUpload()).toBe(2);
    expect(component.showConvertedDrawingsProgress()).toBe(true);
    expect(component.showDrawingConversionSummary()).toBe(false);
  });

  it('should show the success toast when all drawings convert successfully', () => {
    createComponent();
    totalDrawingsToConvert$.next(2);

    drawingsConverted$.next([
      { completedSuccessfully: true },
      { completedSuccessfully: true },
    ] as ConvertedDrawingStatus[]);

    expect(toastService.success).toHaveBeenCalled();
    expect(component.showConvertedDrawingsProgress()).toBe(false);
    expect(component.showDrawingConversionSummary()).toBe(true);
    expect(drawingsFacade.resetTotalDrawingsToConvert).toHaveBeenCalled();
  });

  it('should show the error toast when some drawings fail to convert', () => {
    createComponent();
    totalDrawingsToConvert$.next(2);

    drawingsConverted$.next([
      { completedSuccessfully: true },
      { completedSuccessfully: false },
    ] as ConvertedDrawingStatus[]);

    expect(toastService.error).toHaveBeenCalled();
    expect(component.drawingRecentlyFailedConversionResults).toHaveLength(1);
  });

  it('should not show a toast when conversion is still in progress', () => {
    createComponent();
    totalDrawingsToConvert$.next(2);

    drawingsConverted$.next([{ completedSuccessfully: true }] as ConvertedDrawingStatus[]);

    expect(toastService.success).not.toHaveBeenCalled();
    expect(toastService.error).not.toHaveBeenCalled();
  });

  it('should keep the summary visible when total resets to zero after failures', () => {
    createComponent();
    totalDrawingsToConvert$.next(1);
    drawingsConverted$.next([{ completedSuccessfully: false }] as ConvertedDrawingStatus[]);

    totalDrawingsToConvert$.next(0);

    expect(component.showDrawingConversionSummary()).toBe(true);
    expect(component.showConvertedDrawingsProgress()).toBe(false);
  });

  it('should keep the summary visible when total resets to zero after a successful conversion', () => {
    createComponent();
    totalDrawingsToConvert$.next(1);
    drawingsConverted$.next([{ completedSuccessfully: true }] as ConvertedDrawingStatus[]);

    totalDrawingsToConvert$.next(0);

    expect(component.showDrawingConversionSummary()).toBe(true);
  });

  it('should not show the summary when total resets to zero without any conversions', () => {
    createComponent();

    totalDrawingsToConvert$.next(0);

    expect(component.showDrawingConversionSummary()).toBe(false);
  });

  it('should toggle the popover when there are failed conversions', () => {
    createComponent();
    component.drawingRecentlyFailedConversionResults = [{ completedSuccessfully: false } as ConvertedDrawingStatus];

    component.onTogglePopover();

    expect(component.isConversionPopoverVisible).toBe(true);
  });

  it('should hide the popover when a hide event is received', () => {
    createComponent();
    component.drawingRecentlyFailedConversionResults = [{ completedSuccessfully: false } as ConvertedDrawingStatus];
    component.isConversionPopoverVisible = true;

    component.onTogglePopover(true);

    expect(component.isConversionPopoverVisible).toBe(false);
  });

  it('should not toggle the popover when there are no failed conversions', () => {
    createComponent();

    component.onTogglePopover();

    expect(component.isConversionPopoverVisible).toBe(false);
  });

  it('should dismiss the failed conversion summary when requested', () => {
    createComponent();
    component.isConversionPopoverVisible = true;

    component.dismissFailedConversionSummary();

    expect(drawingsFacade.dismissFailedConversionSummary).toHaveBeenCalled();
    expect(component.isConversionPopoverVisible).toBe(false);
  });

  it('should reset the total drawings to convert when the component is destroyed', () => {
    createComponent();

    fixture.destroy();

    expect(drawingsFacade.resetTotalDrawingsToConvert).toHaveBeenCalled();
  });
});
