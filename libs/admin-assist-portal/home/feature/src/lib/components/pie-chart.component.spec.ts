import { PieChartComponent } from './pie-chart.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { PieSection } from '../models/pie-section.model';
import { PieColorEnum } from '../models/pie-color.enum';

describe('PieChartComponent', () => {
  let component: PieChartComponent;
  let fixture: ComponentFixture<PieChartComponent>;

  //#region Unit Tests Setup

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PieChartComponent],
      imports: [],
      providers: [
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(PieChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  //#endregion

  //#region Tests

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate total and percentages correctly on init', () => {
    component.sections = [
      { label: 'A', value: 30, color: PieColorEnum.Blue, percentage: 0 } as PieSection,
      { label: 'B', value: 70, color: PieColorEnum.GreenDark, percentage: 0 } as PieSection,
    ] as Array<PieSection>;

    component.ngOnInit();

    expect(component.total).toBe(100);
    expect(component.sections[0].percentage).toBe(30);
    expect(component.sections[1].percentage).toBe(70);
  });

  it('should set palette correctly', () => {
    component.sections = [
      { label: 'A', value: 30, color: PieColorEnum.Blue, percentage: 0 } as PieSection,
      { label: 'B', value: 70, color: PieColorEnum.GreenDark, percentage: 0 } as PieSection,
    ] as Array<PieSection>;

    component.ngOnInit();

    expect(component.palette).toEqual([PieColorEnum.Blue, PieColorEnum.GreenDark]);
  });

  it('customizeTooltip should return correct HTML', () => {
    component.sections = [{ label: 'Test', value: 50, color: PieColorEnum.Grey, percentage: 0 }] as Array<PieSection>;
    component.ngOnInit();

    const tooltip = component.customizeTooltip({ point: { index: 0 } });
    const normalize = (html: string) => html.replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();

    const normalizedHtml = normalize(tooltip.html);
    const expectedHtml = normalize(`
      <div style="text-align:center; display:flex; flex-direction:column;">
        <span style="color:#ffffff; font-weight: 700; font-size: 14px;">Test</span>
        <span style="color:#ffffff; font-size: 14px;">50 - 100%</span>
      </div>
    `);

    expect(normalizedHtml).toContain(expectedHtml);
    expect(normalizedHtml).toContain('50 - 100%');
  });

  it('should set tooltip styles when pieChart instance exists', () => {
    const tooltipOptions = {
      color: '',
      border: { color: '' },
      font: { color: '' },
    };

    component.pieChart = {
      instance: {
        _tooltip: {
          _options: tooltipOptions,
        },
      },
    };

    component.ngAfterViewInit();

    expect(tooltipOptions.color).toBe('#000000');
    expect(tooltipOptions.border.color).toBe('#000000');
    expect(tooltipOptions.font.color).toBe('#ffffff');
  });

  it('should not throw if pieChart or instance is missing', () => {
    component.pieChart = null;

    expect(() => component.ngAfterViewInit()).not.toThrow();
  });

  //#endregion
});