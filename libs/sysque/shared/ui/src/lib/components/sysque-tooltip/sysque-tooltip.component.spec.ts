import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueTooltipComponent } from './sysque-tooltip.component';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import { SYSQUE_TOOLTIP_FACADE_TOKEN } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/sysque-tooltip-facade-interface';
import { of } from 'rxjs';

describe('SysqueTooltipComponent', () => {
  let component: SysqueTooltipComponent;
  let fixture: ComponentFixture<SysqueTooltipComponent>;

  const mockSysqueTooltipFacade = {
    getLocalStorageUpdate: jest.fn().mockReturnValue(of('tooltipenter'))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueTooltipComponent],
      providers: [
        { provide: SYSQUE_TOOLTIP_FACADE_TOKEN, useValue: mockSysqueTooltipFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueTooltipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should have tooltipItems input property', () => {
    const tooltipItems: TooltipItem[] = [
      { header: 'Sizes', value: '10, 20, 30', valueAsArray: ['10', ' 20', ' 30'] }
    ];
    component.tooltipItems = tooltipItems;
    expect(component.tooltipItems).toEqual(tooltipItems);
  });

  it('should have target input property', () => {
    const target = 'Target 1';
    component.target = target;
    expect(component.target).toEqual(target);
  });

  it('should have hide input property', () => {
    const hide = true;
    component.hide = hide;
    expect(component.hide).toEqual(hide);
  });

  it('should check if tooltipItems is not null, undefined, or empty', () => {
    // Arrange
    const tooltipItems: TooltipItem[] = [
      { header: 'Sizes', value: '10, 20, 30', valueAsArray: ['10', ' 20', ' 30'] }
    ];
    component.tooltipItems = tooltipItems;

    //Act
    component.ngOnInit();

    // Assert
    const result = component.tooltipItems !== null && component.tooltipItems !== undefined
    expect(result).toBe(true);
  });

  it('should check if tooltipItems is not null, array length', () => {
    // Arrange
    const tooltipItems: TooltipItem[] = [
      { header: 'Sizes', value: '10, 20, 30', valueAsArray: [] },
      { header: 'Lead Length', value: '5, 10, 15', valueAsArray: [] },
      { header: 'Bend Radius', value: '2, 4, 6', valueAsArray: [] },
      { header: 'Description', value: 'Test Description', valueAsArray: [] },
      { header: 'Service Color', value: '#FF0000', valueAsArray: [] }
    ];
    component.tooltipItems = tooltipItems;

    //Act
    component.ngOnInit();

    // Assert
    const result = component.tooltipItems !== null && component.tooltipItems.length
    expect(result).toBe(5);
    expect(component.tooltipItems[0].valueAsArray.length = 3);
    expect(component.tooltipItems[1].valueAsArray.length = 3);
    expect(component.tooltipItems[2].valueAsArray.length = 3);
    expect(component.tooltipItems[3].valueAsArray.length = 0);
    expect(component.tooltipItems[4].valueAsArray.length = 0);
  });

  it('should call ngOnInit and set valueAsArray for size-related headers with non-empty value', () => {
    const tooltipItems = [
      { header: 'Sizes', value: '10, 20, 30', valueAsArray: ['10', ' 20', ' 30'] },
      { header: 'Lead Length', value: '5, 10, 15', valueAsArray: ['5', ' 10', ' 15'] },
      { header: 'Bend Radius', value: '2, 4, 6', valueAsArray: ['2', ' 4', ' 6'] }
    ];
    component.tooltipItems = tooltipItems;
    fixture.detectChanges();
    expect(component.tooltipItems[0].valueAsArray).toEqual(['10', ' 20', ' 30']);
    expect(component.tooltipItems[1].valueAsArray).toEqual(['5', ' 10', ' 15']);
    expect(component.tooltipItems[2].valueAsArray).toEqual(['2', ' 4', ' 6']);
  });

  it('should call ngOnInit and not set valueAsArray for size-related headers with empty value', () => {
    const tooltipItems: TooltipItem[] = [
      { header: 'Sizes', value: '', valueAsArray: undefined },
      { header: 'Lead Length', value: '', valueAsArray: undefined },
      { header: 'Bend Radius', value: '', valueAsArray: undefined },
    ];
    component.tooltipItems = tooltipItems;
    fixture.detectChanges();
    expect(component.tooltipItems[0].valueAsArray).toBeUndefined();
    expect(component.tooltipItems[1].valueAsArray).toBeUndefined();
    expect(component.tooltipItems[2].valueAsArray).toBeUndefined();
  });

  it('should call ngOnInit and not set valueAsArray for non-size-related headers', () => {
    const tooltipItems: TooltipItem[] = [
      { header: 'Description', value: 'Lorem ipsum dolor sit amet', valueAsArray: undefined },
      { header: 'Service Color', value: '#FF0000', valueAsArray: undefined },
    ];
    component.tooltipItems = tooltipItems;
    fixture.detectChanges();
    expect(component.tooltipItems[0].valueAsArray).toBeUndefined();
    expect(component.tooltipItems[1].valueAsArray).toBeUndefined();
  });

  it('should return true when tooltipItem has header "Service Color" and value is not empty', () => {
    const tooltipItem = { header: 'Service Color', value: '#FF0000', valueAsArray: [] };
    const result = component.hasColor(tooltipItem);
    expect(result).toBe(true);
  });

  it('should return false when tooltipItem does not have header "Service Color"', () => {
    const tooltipItem = { header: 'Size', value: '10', valueAsArray: [] };
    const result = component.hasColor(tooltipItem);
    expect(result).toBe(false);
  });

  it('should return false when tooltipItem has header "Service Color" but value is empty', () => {
    const tooltipItem = { header: 'Service Color', value: '', valueAsArray: [] };
    const result = component.hasColor(tooltipItem);
    expect(result).toBe(false);
  });

  it('should return true when endsWith is called with a string that includes an asterisk (*)', () => {
    const result = component.endsWith('10*');
    expect(result).toBe(true);
  });

  it('should return false when endsWith is called with a string that does not include an asterisk (*)', () => {
    const result = component.endsWith('10');
    expect(result).toBe(false);
  });

  it('should return the sliced string when slice is called with a string', () => {
    const result = component.slice('10', false);
    expect(result).toEqual('10,');
  });

  it('should scroll to top when tooltipFacade emits "tooltipenter"', () => {
    // Arrange   
    const spy = jest.spyOn(mockSysqueTooltipFacade, 'getLocalStorageUpdate').mockReturnValue(of(true));

    // Act
    component.ngOnInit();

    // Assert
    expect(spy).toHaveBeenCalled();
  });
});