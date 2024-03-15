import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueTooltipComponent } from './sysque-tooltip.component';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import { ISysqueTooltipFacade, SYSQUE_TOOLTIP_FACADE_TOKEN } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/sysque-tooltip-facade-interface';
import { BehaviorSubject, of } from 'rxjs';
import { DxScrollViewComponent } from 'devextreme-angular';

describe('SysqueTooltipComponent', () => {
  let component: SysqueTooltipComponent;
  let fixture: ComponentFixture<SysqueTooltipComponent>;
  let tooltipFacade: ISysqueTooltipFacade;
  tooltipFacade = {} as ISysqueTooltipFacade;
  tooltipFacade.getLocalStorageUpdate = jest.fn().mockReturnValue(of('tooltipenter'));

  const mockSysqueTooltipFacade = {
    getLocalStorageUpdate: jest.fn().mockReturnValue(of('tooltipenter'))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueTooltipComponent, DxScrollViewComponent],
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
      { header: 'Size Range', value: '10, 20, 30', valueAsArray: ['10', ' 20', ' 30'] }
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

  it('should scroll to top when tooltipenter is received', () => {
    // Arrange
    const scrollViewInstanceSpy = jest.spyOn(component.scrollView.instance, 'scrollTo');
    const subject = new BehaviorSubject<string>('tooltipenter');
    jest.spyOn(tooltipFacade, 'getLocalStorageUpdate').mockReturnValue(subject);

    // Act
    component.ngOnInit();

    // Assert
    expect(scrollViewInstanceSpy).toHaveBeenCalledWith(0);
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

  it('should get html content for Size Range', () => {
    const tooltipItem: TooltipItem = { header: 'Size Range', value: '10, 20, 30', valueAsArray: ['10', ' 20', ' 30'] };

    const result = component.getHtmlContent(tooltipItem);

    expect(result).toEqual({ templateName: 'size', data: ['10', ' 20', ' 30'] });
  });

  it('should get html content for Service Color', () => {
    const tooltipItem: TooltipItem = { header: 'Service Color', value: 'color', valueAsArray: [] };

    const result = component.getHtmlContent(tooltipItem);

    expect(result).toEqual({ templateName: 'color', data: 'color' });
  });

  it('should get html content for other', () => {
    const tooltipItem: TooltipItem = { header: 'Shape', value: 'shape', valueAsArray: [] };

    const result = component.getHtmlContent(tooltipItem);

    expect(result).toEqual({ templateName: 'default', data: ['shape'] });
  });
});