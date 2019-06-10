import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { GroupingComponent } from './grouping.component';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

describe('GroupingComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [ GroupingComponent ]
    })
    .compileComponents();
  }));

  it('should initially display a single select box with Choose grouping... selected', fakeAsync(() => {
    const fixture = TestBed.createComponent(GroupingComponent);
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one' }];
    fixture.detectChanges();
    tick();

    const selects = fixture.debugElement.queryAll(By.css('select'));
    expect(selects.length).toBe(1);
    expect((<HTMLSelectElement>selects[0].nativeElement).selectedOptions[0].innerText).toBe('Choose grouping...');
  }));

  it('should add another select box when the last is selected', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    selectValue(fixture, '#group-select-0', 'one');
    selectValue(fixture, '#group-select-1', 'two');

    const selects = fixture.debugElement.queryAll(By.css('select'));
    expect(selects.length).toBe(3);
  });

  it('should NOT add another a select box when a selection is changed', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    selectValue(fixture, '#group-select-0', 'one');
    selectValue(fixture, '#group-select-0', 'two');

    const selects = fixture.debugElement.queryAll(By.css('select'));
    expect(selects.length).toBe(2);
  });

  it('it should NOT allow the user to select previously selected columns', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    selectValue(fixture, '#group-select-0', 'one');

    expect(getOptions(fixture, '#group-select-1')).toEqual(['two', 'three']);
  });

  it('it should clear subsequent selections when a previous selection is changed', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    selectValue(fixture, '#group-select-0', 'one');

    selectValue(fixture, '#group-select-1', 'two');

    selectValue(fixture, '#group-select-0', 'three');

    expect(fixture.debugElement.queryAll(By.css('select')).length).toEqual(2);
  });

  it('it should not add another select when all available columns have been selected', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    selectValue(fixture, '#group-select-0', 'one');

    selectValue(fixture, '#group-select-1', 'two');

    selectValue(fixture, '#group-select-2', 'three');

    const selects = fixture.debugElement.queryAll(By.css('select'));
    expect(selects.length).toBe(3);
  });

  it('should fire the selectedColumnsChanged event when the selection changes', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    const emits = [];
    fixture.componentInstance.selectedColumnsChange.subscribe(v => emits.push(v))

    selectValue(fixture, '#group-select-0', 'one');

    selectValue(fixture, '#group-select-1', 'two');

    selectValue(fixture, '#group-select-2', 'three');

    selectValue(fixture, '#group-select-0', 'two');

    expect(emits).toEqual([
      ['one'],
      ['one', 'two'],
      ['one', 'two', 'three'],
      ['two']
    ])
  });

  it('should remove all selections if the available columns list changes', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    selectValue(fixture, '#group-select-0', 'one');

    selectValue(fixture, '#group-select-1', 'two');

    selectValue(fixture, '#group-select-2', 'three');

    fixture.componentInstance.availableColumns =[{ name: 'One', dataField: 'one'  }, { name: 'Four', dataField: 'four'  }];;
    fixture.componentInstance.ngOnChanges(<any>{ availableColumns: { } })
    fixture.detectChanges();

    expect(fixture.debugElement.queryAll(By.css('select')).length).toBe(1);
  });

  it('should not display the initial select box if there are no available columns', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    fixture.detectChanges();

    const selects = fixture.debugElement.queryAll(By.css('select'));
    expect(selects.length).toBe(0);
  });

  it('should reflect changes to selectedColumns', fakeAsync(() => {
    const fixture = TestBed.createComponent(GroupingComponent);
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    fixture.componentInstance.selectedColumns = ['two', 'one'];
    fixture.componentInstance.ngOnChanges(<any>{ selectedColumns: { currentValue: ['two', 'one'] } })
    fixture.detectChanges();
    tick();

    expect(fixture.debugElement.query(By.css('#group-select-0')).nativeElement.value).toBe('two');
    expect(fixture.debugElement.query(By.css('#group-select-1')).nativeElement.value).toBe('one');
  }));

  it('should filter selectedColumns to contain only columns in availableColumns', fakeAsync(() => {
    const fixture = TestBed.createComponent(GroupingComponent);
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    fixture.componentInstance.selectedColumns = ['two', 'one', 'not a column'];
    fixture.componentInstance.ngOnChanges(<any>{ selectedColumns: { currentValue: ['two', 'one', 'not a column'] } })
    
    expect(fixture.componentInstance.selectedColumns).toEqual(['two', 'one']);
  }));

  it('should clear all groups when the clear all button is clicked', () => {
    const fixture = TestBed.createComponent(GroupingComponent);
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    selectValue(fixture, '#group-select-0', 'one');

    selectValue(fixture, '#group-select-1', 'two');

    selectValue(fixture, '#group-select-2', 'three');
    
    const emits = [];
    fixture.componentInstance.selectedColumnsChange.subscribe(v => emits.push(v));

    clickButton(fixture, '#clear-groups-button');

    expect(fixture.debugElement.queryAll(By.css('select')).length).toEqual(0);
    expect(fixture.componentInstance.selectedColumns.length).toEqual(0);
    expect(emits).toEqual([[]]);
  });

  it('should remove the selected grouping when the clear group button is clicked', () => {

    const fixture = TestBed.createComponent(GroupingComponent);
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    selectValue(fixture, '#group-select-0', 'one');

    selectValue(fixture, '#group-select-1', 'two');

    selectValue(fixture, '#group-select-2', 'three');

    console.log(`selected columns: ${fixture.componentInstance.selectedColumns}`);
    
    const emits = [];
    fixture.componentInstance.selectedColumnsChange.subscribe(v => emits.push(v));

    clickButton(fixture, '#group-clear-1');

    expect(fixture.componentInstance.selectedColumns.filter(column=>column==='two').length).toEqual(0);
    expect(emits).toEqual([['one','three']]);    
  });
});

function selectValue(fixture: ComponentFixture<any>, selector: string, value: string) {
  const select: HTMLSelectElement = fixture.debugElement.query(By.css(selector)).nativeElement;
  select.value = value;
  select.dispatchEvent(new Event('change'));
  fixture.detectChanges();
}

function clickButton(fixture: ComponentFixture<any>, selector: string) {
  const button: HTMLButtonElement = fixture.debugElement.query(By.css(selector)).nativeElement;
  button.click();
  fixture.detectChanges(); 
}

function getOptions(fixture: ComponentFixture<any>, selector: string) {
  const select: HTMLSelectElement = fixture.debugElement.query(By.css(selector)).nativeElement;
  const options = [];
  // Skip the placeholder option.
  for(let i = 1; i < select.options.length; i++) { options.push(select.options.item(i).value); }
  return options;
}
