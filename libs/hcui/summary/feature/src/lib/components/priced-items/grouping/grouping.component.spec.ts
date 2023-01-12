import { waitForAsync, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { GroupingComponent } from './grouping.component';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { NgSelectModule, NgSelectComponent } from '@ng-select/ng-select';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ComponentFixture } from '@angular/core/testing';

export function clickButton(fixture: ComponentFixture<any>, selector: string) {
  const button: HTMLButtonElement = fixture.debugElement.query(By.css(selector)).nativeElement;
  button.click();
  fixture.detectChanges();
}

export function ngSelectValue(fixture: ComponentFixture<any>, selector: string, value: any) {
  const select = fixture.debugElement.query(By.css(selector));
  select.triggerEventHandler('change', value);
  fixture.detectChanges();
}

describe('GroupingComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
      imports: [FormsModule, NgSelectModule, TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [GroupingComponent],
    }).compileComponents();
  }));

  it('should initially display a single select box with Add grouping... selected', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    const available = [{ name: 'One', dataField: 'one' }];
    fixture.componentInstance.availableColumns = available;
    fixture.componentInstance.ngOnChanges({ availableColumns: <any>{ currentValue: available } });
    fixture.detectChanges();

    const selects = fixture.debugElement.queryAll(By.css('ng-select'));

    expect(selects.length).toBe(1);
    expect((<HTMLSelectElement>selects[0].nativeElement).innerText).toBe('en.summary.grouping.addGrouping');
  });

  it('should add another select box when the last is selected', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    const available = [
      { name: 'One', dataField: 'one' },
      { name: 'Two', dataField: 'two' },
      { name: 'Three', dataField: 'three' },
    ];
    fixture.componentInstance.availableColumns = available;
    fixture.componentInstance.ngOnChanges({ availableColumns: <any>{ currentValue: available } });
    fixture.detectChanges();

    ngSelectValue(fixture, '#group-select-0', available[0]);
    ngSelectValue(fixture, '#group-select-1', available[1]);

    const selects = fixture.debugElement.queryAll(By.css('ng-select'));
    expect(selects.length).toBe(3);
  });

  it('should NOT add another a select box when a selection is changed', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    const available = [
      { name: 'One', dataField: 'one' },
      { name: 'Two', dataField: 'two' },
      { name: 'Three', dataField: 'three' },
    ];
    fixture.componentInstance.availableColumns = available;
    fixture.componentInstance.ngOnChanges({ availableColumns: <any>{ currentValue: available } });
    fixture.detectChanges();

    ngSelectValue(fixture, '#group-select-0', available[0]);
    ngSelectValue(fixture, '#group-select-0', available[1]);

    const selects = fixture.debugElement.queryAll(By.css('ng-select'));
    expect(selects.length).toBe(2);
  });

  it('it should NOT allow the user to select previously selected columns', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    const available = [
      { name: 'One', dataField: 'one' },
      { name: 'Two', dataField: 'two' },
      { name: 'Three', dataField: 'three' },
    ];
    fixture.componentInstance.availableColumns = available;
    fixture.componentInstance.ngOnChanges({ availableColumns: <any>{ currentValue: available } });
    fixture.detectChanges();
    ngSelectValue(fixture, '#group-select-0', available[0]);

    const comp = fixture.debugElement.query(By.css('#group-select-0')).injector.get(NgSelectComponent);
    expect(comp.items).toEqual([
      { name: 'One', dataField: 'one' },
      { name: 'Two', dataField: 'two' },
    ]);
  });

  it('it should clear subsequent selections when a previous selection is changed', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    const available = [
      { name: 'One', dataField: 'one' },
      { name: 'Two', dataField: 'two' },
      { name: 'Three', dataField: 'three' },
    ];
    fixture.componentInstance.availableColumns = available;
    fixture.componentInstance.ngOnChanges({ availableColumns: <any>{ currentValue: available } });
    fixture.detectChanges();

    ngSelectValue(fixture, '#group-select-0', available[0]);
    ngSelectValue(fixture, '#group-select-1', available[1]);
    ngSelectValue(fixture, '#group-select-0', available[2]);

    expect(fixture.debugElement.queryAll(By.css('ng-select')).length).toEqual(2);
  });

  it('it should not add another select when all available columns have been selected', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    const available = [
      { name: 'One', dataField: 'one' },
      { name: 'Two', dataField: 'two' },
      { name: 'Three', dataField: 'three' },
    ];
    fixture.componentInstance.availableColumns = available;
    fixture.componentInstance.ngOnChanges({ availableColumns: <any>{ currentValue: available } });
    fixture.detectChanges();

    ngSelectValue(fixture, '#group-select-0', available[0]);
    ngSelectValue(fixture, '#group-select-1', available[1]);
    ngSelectValue(fixture, '#group-select-2', available[2]);

    const selects = fixture.debugElement.queryAll(By.css('ng-select'));
    expect(selects.length).toBe(3);
  });

  it('should fire the selectedColumnsChanged event when the selection changes', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    const available = [
      { name: 'One', dataField: 'one' },
      { name: 'Two', dataField: 'two' },
      { name: 'Three', dataField: 'three' },
    ];
    fixture.componentInstance.availableColumns = available;
    fixture.componentInstance.ngOnChanges({ availableColumns: <any>{ currentValue: available } });
    fixture.detectChanges();

    const emits = [];
    fixture.componentInstance.selectedColumnsChange.subscribe((v) => emits.push(v));

    ngSelectValue(fixture, '#group-select-0', available[0]);
    ngSelectValue(fixture, '#group-select-1', available[1]);
    ngSelectValue(fixture, '#group-select-2', available[2]);

    ngSelectValue(fixture, '#group-select-0', available[1]);

    expect(emits).toEqual([['one'], ['one', 'two'], ['one', 'two', 'three'], ['two']]);
  });

  it('should remove all selections if the available columns list changes', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    let available = [
      { name: 'One', dataField: 'one' },
      { name: 'Two', dataField: 'two' },
      { name: 'Three', dataField: 'three' },
    ];
    fixture.componentInstance.availableColumns = available;
    fixture.componentInstance.ngOnChanges({ availableColumns: <any>{ currentValue: available } });
    fixture.detectChanges();

    ngSelectValue(fixture, '#group-select-0', available[0]);
    ngSelectValue(fixture, '#group-select-1', available[1]);
    ngSelectValue(fixture, '#group-select-2', available[2]);

    available = [
      { name: 'One', dataField: 'one' },
      { name: 'Four', dataField: 'four' },
    ];
    fixture.componentInstance.availableColumns = available;
    fixture.componentInstance.ngOnChanges(<any>{ availableColumns: { currentValue: available } });
    fixture.detectChanges();

    expect(fixture.debugElement.queryAll(By.css('ng-select')).length).toBe(1);
  });

  it('should not display the initial select box if there are no available columns', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    fixture.detectChanges();

    const selects = fixture.debugElement.queryAll(By.css('ng-select'));
    expect(selects.length).toBe(0);
  });

  it('should reflect changes to selectedColumns', fakeAsync(() => {
    const fixture = TestBed.createComponent(GroupingComponent);
    const available = [
      { name: 'One', dataField: 'one' },
      { name: 'Two', dataField: 'two' },
      { name: 'Three', dataField: 'three' },
    ];
    fixture.componentInstance.availableColumns = available;
    fixture.componentInstance.ngOnChanges({ availableColumns: <any>{ currentValue: available } });
    fixture.detectChanges();

    const selected = ['two', 'one'];
    fixture.componentInstance.selectedColumns = selected;
    fixture.componentInstance.ngOnChanges(<any>{ selectedColumns: { currentValue: selected } });
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    const select1 = fixture.debugElement.query(By.css('#group-select-0')).injector.get(NgSelectComponent);
    const select2 = fixture.debugElement.query(By.css('#group-select-1')).injector.get(NgSelectComponent);

    expect(select1.selectedValues).toEqual([{ name: 'Two', dataField: 'two' }]);
    expect(select2.selectedValues).toEqual([{ name: 'One', dataField: 'one' }]);
  }));

  it('should filter selectedColumns to contain only columns in availableColumns', fakeAsync(() => {
    const fixture = TestBed.createComponent(GroupingComponent);
    const available = [
      { name: 'One', dataField: 'one' },
      { name: 'Two', dataField: 'two' },
      { name: 'Three', dataField: 'three' },
    ];
    fixture.componentInstance.availableColumns = available;
    fixture.componentInstance.ngOnChanges({ availableColumns: <any>{ currentValue: available } });
    fixture.detectChanges();

    fixture.componentInstance.selectedColumns = ['two', 'one', 'not a column'];
    fixture.componentInstance.ngOnChanges(<any>{ selectedColumns: { currentValue: ['two', 'one', 'not a column'] } });

    expect(fixture.componentInstance.selectedColumns).toEqual(['two', 'one']);
  }));

  it('should clear all groups when the clear all button is clicked', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    const available = [
      { name: 'One', dataField: 'one' },
      { name: 'Two', dataField: 'two' },
      { name: 'Three', dataField: 'three' },
    ];
    fixture.componentInstance.availableColumns = available;
    fixture.componentInstance.ngOnChanges({ availableColumns: <any>{ currentValue: available } });
    fixture.detectChanges();

    ngSelectValue(fixture, '#group-select-0', available[0]);
    ngSelectValue(fixture, '#group-select-1', available[1]);
    ngSelectValue(fixture, '#group-select-2', available[2]);

    const emits = [];
    fixture.componentInstance.selectedColumnsChange.subscribe((v) => emits.push(v));

    clickButton(fixture, '#clear-groups-button');

    expect(fixture.debugElement.queryAll(By.css('select')).length).toEqual(0);
    expect(fixture.componentInstance.selectedColumns.length).toEqual(0);
    expect(emits).toEqual([[]]);
  });

  it('should remove the selected grouping when the clear group button is clicked', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    const available = [
      { name: 'One', dataField: 'one' },
      { name: 'Two', dataField: 'two' },
      { name: 'Three', dataField: 'three' },
    ];
    fixture.componentInstance.availableColumns = available;
    fixture.componentInstance.ngOnChanges({ availableColumns: <any>{ currentValue: available } });
    fixture.detectChanges();

    ngSelectValue(fixture, '#group-select-0', available[0]);
    ngSelectValue(fixture, '#group-select-1', available[1]);
    ngSelectValue(fixture, '#group-select-2', available[2]);

    const emits = [];
    fixture.componentInstance.selectedColumnsChange.subscribe((v) => emits.push(v));

    clickButton(fixture, '#group-clear-1');

    expect(fixture.componentInstance.selectedColumns.filter((column) => column === 'two').length).toEqual(0);
    expect(emits).toEqual([['one', 'three']]);
  });
});
