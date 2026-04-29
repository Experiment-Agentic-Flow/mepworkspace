import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SizeEditCellTemplateComponent } from './size-edit-cell-template.component';
import { MockDirective } from 'ng-mocks';
import { DxTemplateDirective } from 'devextreme-angular';

describe('SizeEditTemplateComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SizeEditCellTemplateComponent, MockDirective(DxTemplateDirective)],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('changeSizeValue() should  call setValue()', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const cellInfo: any = { value: ['1', '2', '3'], data: { sizes: ['1', '2', '3'] }, setValue: () => {} };

    const setSpy = jest.spyOn(cellInfo, 'setValue');

    component.changeSizeValue(cellInfo);

    expect(setSpy).toHaveBeenCalled();
  });

  it('onKeyDown() tab with last size index should  set cancelBubble property to false', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const event: any = { key: 'Tab', cancelBubble: true, shiftKey: false };
    const cellInfo: any = {};

    component.onKeyDown(event, 2, cellInfo);

    expect(event.cancelBubble).toEqual(false);
  });

  it('onKeyDown() Shift + tab in first size index should set cancelBubble property to false', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const event: any = { key: 'Tab', cancelBubble: true, shiftKey: true };
    const cellInfo: any = {};

    component.onKeyDown(event, 0, cellInfo);

    expect(event.cancelBubble).toEqual(false);
  });

  it('onKeyDown() Shift + tab other than first size index should set cancelBubble property to true', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const event: any = { key: 'Tab', cancelBubble: true, shiftKey: true };
    const cellInfo: any = {};

    component.onKeyDown(event, 1, cellInfo);

    expect(event.cancelBubble).toEqual(true);
  });

  it('onKeyDown() tab other than last size index should  set cancelBubble property to true', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const event: any = { key: 'Tab', cancelBubble: true, shiftKey: true };

    const cellInfo: any = {};

    component.onKeyDown(event, 1, cellInfo);

    expect(event.cancelBubble).toEqual(true);
  });

  it('onFocus() should call select()', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const sizeInput = document.createElement('input');
    sizeInput.value = '123';
    jest.spyOn(sizeInput, 'select');

    const e: any = { target: sizeInput };

    component.onFocus(e);
    expect(sizeInput.select).toHaveBeenCalled();
  });

  it('changeSizeValue() should set sizeString value', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const cellInfo: any = { value: ['1', '2', '3'], data: { sizes: ['1', '2'] }, setValue: () => {} };

    const setSpy = jest.spyOn(cellInfo, 'setValue');

    component.changeSizeValue(cellInfo);

    expect(setSpy).toHaveBeenCalled();
    expect(cellInfo.data.sizeString).toEqual('1x2');
  });

  it('onKeyDown() Escape should reset sizes and sizeString to original value', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const event: any = { key: 'Escape', cancelBubble: true, shiftKey: false };
    const cellInfo: any = {
      value: ['1', '2', '3'],
      data: { sizes: ['1', '2', '3'], sizesOriginal: ['11', '12', '13'] },
      setValue: () => {},
    };

    component.onKeyDown(event, 2, cellInfo);

    expect(cellInfo.data.sizes).toEqual(['11', '12', '13']);
    expect(cellInfo.data.sizeString).toEqual('11x12x13');
  });
});
