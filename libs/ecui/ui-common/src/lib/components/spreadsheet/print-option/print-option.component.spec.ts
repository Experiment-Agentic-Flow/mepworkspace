import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import { PrintOptionComponent } from './print-option.component';

describe(PrintOptionComponent.name, () => {
  let component: PrintOptionComponent;
  let fixture: ComponentFixture<PrintOptionComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [PrintOptionComponent],
      providers: []
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PrintOptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should work', () => {
    expect(component).toBeTruthy();

    component.toggleShowGridlines();
    expect(component.printOptions.showGridlines).toBeTruthy();

    component.toggleIndentLevels();
    expect(component.printOptions.indentLevels).toBeTruthy();

    component.toggleIncludeGrandTotal();
    expect(component.printOptions.includeGrandTotal).toBeTruthy();

    component.toggleUseSpreadsheetColors();
    expect(component.printOptions.useSpreadsheetColors).toBeTruthy();    
    component.onOk();

    const spy = spyOn(component.close, 'emit');
    component.onKeyDown({ key: KeyboardEventKey.ArrowLeft } as KeyboardEvent);

    component.onKeyDown({ key: KeyboardEventKey.Escape } as KeyboardEvent);
    expect(spy).toHaveBeenCalled();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
