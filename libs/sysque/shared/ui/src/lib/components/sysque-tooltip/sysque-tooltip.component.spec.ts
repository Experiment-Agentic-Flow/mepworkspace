import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueTooltipComponent } from './sysque-tooltip.component';

describe('SysqueTooltipComponent', () => {
  let component: SysqueTooltipComponent;
  let fixture: ComponentFixture<SysqueTooltipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueTooltipComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueTooltipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize tooltipItems', () => {
    expect(component.tooltipItems).toBeDefined();
    expect(component.tooltipItems.length).toBe(12);
  });

  it('should set fittingName to "FittingNameInfo" on ngOnInit', () => {
    component.ngOnInit();
    expect(component.fittingName).toBe('FittingNameInfo');
  });

  it('should initialize tooltipItems with correct values on ngOnInit', () => {
    component.ngOnInit();
    const expectedTooltipItems = [
      { header: 'FiitingTYpe', value: 'FittingTypeVal' },
      { header: 'Angle', value: 'AngleVal' },
      { header: 'Connectors', value: 'ConnectorsVal' },
      { header: 'Position', value: 'PositionVal' },
      { header: 'Manufacturer', value: 'ManufacturerVal' },
      { header: 'Sizes', value: 'SizesVal' },
      { header: 'Service Color', value: 'Service ColorVal' },
      { header: 'Shape', value: 'ShapeVal' },
      { header: 'Length', value: 'LengthVal' },
      { header: 'Service Type', value: 'Service TypeVal' },
      { header: 'Lead Length', value: 'Lead LengthVal' },
      { header: 'Bend Radius', value: 'Bend RadiusVal' }
    ];
    expect(component.tooltipItems).toEqual(expectedTooltipItems);
  });
});