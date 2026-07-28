import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { TranslocoPipe, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { DrawingsExportService } from '../../../../services/drawings-export.service';
import { DrawingsPageToolbarExportComponent } from './drawings-page-toolbar.export.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

describe('DrawingsPageToolbarExportComponent', () => {
  let component: DrawingsPageToolbarExportComponent;
  let fixture: ComponentFixture<DrawingsPageToolbarExportComponent>;
  let drawingsFacade: DrawingsFacade;
  let estimatesApi: EstimatesApi;
  let drawingsExportService: DrawingsExportService;
  let allActiveDrawings: WritableSignal<Drawing[]>;
  let selectedEstimate: WritableSignal<Estimate>;

  beforeEach(async () => {
    jest.resetAllMocks();

    selectedEstimate = signal({ id: 'estimate-1', name: 'Test Estimate' } as Estimate);

    allActiveDrawings = signal([
      { id: 'drawing-1', name: 'Drawing 1' },
      { id: 'drawing-2', name: 'Drawing 2' },
      { id: null, name: 'No drawing' },
    ] as Drawing[]);

    drawingsFacade = MockService(DrawingsFacade, {
      allActiveDrawings,
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate,
    });

    drawingsExportService = MockService(DrawingsExportService, {
      exportToExcel: jest.fn().mockResolvedValue(undefined),
    });

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageToolbarExportComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: DrawingsExportService, useValue: drawingsExportService },
      ],
    })
      .overrideComponent(DrawingsPageToolbarExportComponent, {
        set: {
          imports: [IconButtonComponent, TranslocoPipe],
        },
      })
      .compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsPageToolbarExportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    const subject = createComponent();

    expect(subject).toBeTruthy();
  });

  it('should disable the export button when no drawings are available', () => {
    allActiveDrawings.set([]);

    const subject = createComponent();

    expect(subject.isDisabled()).toBe(true);
  });

  it('should disable the export button when only "No drawing" entry exists', () => {
    allActiveDrawings.set([{ id: null, name: 'No drawing' }] as Drawing[]);

    const subject = createComponent();

    expect(subject.isDisabled()).toBe(true);
  });

  it('should enable the export button when drawings are available', () => {
    const subject = createComponent();

    expect(subject.isDisabled()).toBe(false);
  });

  it('should filter out drawings with null id', () => {
    const subject = createComponent();

    const filteredDrawings = subject['allActiveDrawings']();

    expect(filteredDrawings).toHaveLength(2);
    expect(filteredDrawings.every((d) => d.id !== null)).toBe(true);
  });

  it('should call DrawingsExportService.exportToExcel with filtered drawings and job name when export button is clicked', () => {
    const subject = createComponent();

    subject.exportDrawings();

    expect(drawingsExportService.exportToExcel).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ id: 'drawing-1' }),
        expect.objectContaining({ id: 'drawing-2' }),
      ]),
      'Test Estimate'
    );
    expect(drawingsExportService.exportToExcel).toHaveBeenCalledWith(
      expect.not.arrayContaining([expect.objectContaining({ id: null })]),
      'Test Estimate'
    );
  });

  it('should render IconButton with correct props', () => {
    const subject = createComponent();

    const iconButton = fixture.debugElement.query((el) => el.componentInstance instanceof IconButtonComponent);

    expect(iconButton).toBeTruthy();
    expect(iconButton.componentInstance.isDisabled()).toBe(false);
    expect(iconButton.componentInstance.size()).toBe(32);
    expect(iconButton.componentInstance.dataTestId()).toBe('exportDrawingsMenuButton');
    expect(iconButton.componentInstance.dataProductId()).toBe('exportDrawingsGridToolbarButton');
    expect(iconButton.componentInstance.icon()).toEqual({ svgSrc: 'assets/estimation/images/export-excel.svg' });
  });

  it('should render tooltip with correct translation key', () => {
    const subject = createComponent();

    const iconButton = fixture.debugElement.query((el) => el.componentInstance instanceof IconButtonComponent);

    expect(iconButton.componentInstance.tooltip()).toEqual({
      text: 'drawingsFeature.newDrawingList.exportToExcel',
    });
  });

  it('should call exportDrawings when IconButton is clicked', () => {
    const subject = createComponent();
    jest.spyOn(subject, 'exportDrawings');

    const iconButton = fixture.debugElement.query((el) => el.componentInstance instanceof IconButtonComponent);
    iconButton.nativeElement.click();

    expect(subject.exportDrawings).toHaveBeenCalled();
  });

  it('should update disabled state when drawings list changes', () => {
    const subject = createComponent();

    expect(subject.isDisabled()).toBe(false);

    allActiveDrawings.set([]);
    fixture.detectChanges();

    expect(subject.isDisabled()).toBe(true);
  });
});
