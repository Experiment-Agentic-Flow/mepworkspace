import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { GroupingComponent } from './grouping.component';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

fdescribe('GroupingComponent', () => {
  let component: GroupingComponent;
  let fixture: ComponentFixture<GroupingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [ GroupingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display an add group button', () => {
    const button = fixture.debugElement.query(By.css('#add-group-button'));
    expect(button).not.toBeNull();
  });

  it('should NOT display any selects', () => {
    const selects = fixture.debugElement.queryAll(By.css('select'));
    expect(selects.length).toBe(0);
  });

  it('should add a select box when the add group button is clicked', () => {
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    clickButton(fixture, '#add-group-button');

    const selects = fixture.debugElement.queryAll(By.css('select'));
    expect(selects.length).toBe(1);
  });

  it('it should not allow the user to select previosely slected columns', () => {
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    clickButton(fixture, '#add-group-button');

    selectValue(fixture, '#group-select-0', 'one');

    clickButton(fixture, '#add-group-button');

    expect(getOptions(fixture, '#group-select-1')).toEqual(['two', 'three']);
  });

  it('it should clear subsequent selections when a previouse selection is changed', () => {
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    clickButton(fixture, '#add-group-button');

    selectValue(fixture, '#group-select-0', 'one');

    clickButton(fixture, '#add-group-button');

    selectValue(fixture, '#group-select-1', 'two');

    selectValue(fixture, '#group-select-0', 'three');

    expect(fixture.debugElement.queryAll(By.css('select')).length).toEqual(1);
  });

  it('it should disable the add group button when the last column has not been selected', () => {
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    clickButton(fixture, '#add-group-button');

    const addGroupButton: HTMLButtonElement = fixture.debugElement.query(By.css('#add-group-button')).nativeElement;
    expect(addGroupButton.attributes['disabled']).toBeDefined();
  });

  it('it should disable the add group button when all available columns have been selected', () => {
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    clickButton(fixture, '#add-group-button');
    selectValue(fixture, '#group-select-0', 'one');

    clickButton(fixture, '#add-group-button');
    selectValue(fixture, '#group-select-1', 'two');


    clickButton(fixture, '#add-group-button');
    selectValue(fixture, '#group-select-2', 'three');


    const addGroupButton: HTMLButtonElement = fixture.debugElement.query(By.css('#add-group-button')).nativeElement;
    expect(addGroupButton.attributes['disabled']).toBeDefined();
  });

  it('should fire the selectedColumnsChanged event when the selection changes', () => {
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    const emits = [];
    fixture.componentInstance.selectedColumnsChange.subscribe(v => emits.push(v))

    clickButton(fixture, '#add-group-button');
    selectValue(fixture, '#group-select-0', 'one');

    clickButton(fixture, '#add-group-button');
    selectValue(fixture, '#group-select-1', 'two');


    clickButton(fixture, '#add-group-button');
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
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    clickButton(fixture, '#add-group-button');
    selectValue(fixture, '#group-select-0', 'one');

    clickButton(fixture, '#add-group-button');
    selectValue(fixture, '#group-select-1', 'two');


    clickButton(fixture, '#add-group-button');
    selectValue(fixture, '#group-select-2', 'three');

    fixture.componentInstance.availableColumns =[{ name: 'One', dataField: 'one'  }, { name: 'Four', dataField: 'four'  }];;
    fixture.componentInstance.ngOnChanges(<any>{ availableColumns: { } })
    fixture.detectChanges();

    expect(fixture.debugElement.queryAll(By.css('select')).length).toBe(0);
  });

  it('should disable the add button if available columns is undefined', () => {
    const addGroupButton: HTMLButtonElement = fixture.debugElement.query(By.css('#add-group-button')).nativeElement;
    expect(addGroupButton.attributes['disabled']).toBeDefined();
  });

  it('should reflect changes to selectedColumns', fakeAsync(() => {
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
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    fixture.componentInstance.selectedColumns = ['two', 'one', 'not a column'];
    fixture.componentInstance.ngOnChanges(<any>{ selectedColumns: { currentValue: ['two', 'one', 'not a column'] } })
    
    expect(fixture.componentInstance.selectedColumns).toEqual(['two', 'one']);
  }));

  it('should clear all groups when the clear button is clicked', fakeAsync(() => {
    fixture.componentInstance.availableColumns = [{ name: 'One', dataField: 'one'  }, { name: 'Two', dataField: 'two'  }, { name: 'Three', dataField: 'three'  }];
    fixture.detectChanges();

    clickButton(fixture, '#add-group-button');
    selectValue(fixture, '#group-select-0', 'one');

    clickButton(fixture, '#add-group-button');
    selectValue(fixture, '#group-select-1', 'two');


    clickButton(fixture, '#add-group-button');
    selectValue(fixture, '#group-select-2', 'three');
    
    const emits = [];
    fixture.componentInstance.selectedColumnsChange.subscribe(v => emits.push(v));

    clickButton(fixture, '#clear-groups-button');
    fixture.detectChanges();
    tick();

    expect(fixture.debugElement.queryAll(By.css('select')).length).toEqual(0);
    expect(fixture.componentInstance.selectedColumns.length).toEqual(0);
    expect(emits).toEqual([[]]);
  }));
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
  for(let i = 0; i < select.options.length; i++) { options.push(select.options.item(i).value); }
  return options;
}
