import { TestBed } from '@angular/core/testing';
import { SizeEditCellTemplateComponent } from './size-edit-cell-template.component';

describe('SizeEditTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SizeEditCellTemplateComponent]
    })
      .compileComponents();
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

    const cellInfo: any = { value: ["1", "2", "3"], data: { sizes: ["1", "2", "3"] }, setValue: () => { } };

    const setSpy = spyOn(cellInfo, 'setValue');

    component.changeSizeValue(cellInfo);

    expect(setSpy).toHaveBeenCalled();
  });

  it('onKeyDown() tab with last size index should  set cancelBubble property to false', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const event: any = { key: 'Tab', cancelBubble: true, shiftKey: false };

    component.onKeyDown(event, 2);

    expect(event.cancelBubble).toEqual(false);
  });

  it('onKeyDown() Shift + tab in first size index should set cancelBubble property to false', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const event: any = { key: 'Tab', cancelBubble: true, shiftKey: true };

    component.onKeyDown(event, 0);

    expect(event.cancelBubble).toEqual(false);
  });

  it('onKeyDown() Shift + tab other than first size index should set cancelBubble property to true', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const event: any = { key: 'Tab', cancelBubble: true, shiftKey: true };

    component.onKeyDown(event, 1);

    expect(event.cancelBubble).toEqual(true);
  });

  it('onKeyDown() tab other than last size index should  set cancelBubble property to true', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const event: any = { key: 'Tab', cancelBubble: true, shiftKey: true };

    component.onKeyDown(event, 1);

    expect(event.cancelBubble).toEqual(true);
  });

  it('onFocus() should call select()', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const sizeInput = document.createElement('input');
    sizeInput.value = '123';
    spyOn(sizeInput, 'select');

    const e: any = { target: sizeInput }

    component.onFocus(e);

    expect(sizeInput.selectionStart).toEqual(3);
    expect(sizeInput.selectionEnd).toEqual(3);
  });

  it('changeSizeValue() should set sizeString value', () => {
    const fixture = TestBed.createComponent(SizeEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const cellInfo: any = { value: ["1", "2", "3"], data: { sizes: ["1", "2"] }, setValue: () => { } };

    const setSpy = spyOn(cellInfo, 'setValue');

    component.changeSizeValue(cellInfo);

    expect(setSpy).toHaveBeenCalled();
    expect(cellInfo.data.sizeString).toEqual("1x2");
  });
});
