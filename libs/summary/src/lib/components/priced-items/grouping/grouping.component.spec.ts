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
    const button: HTMLButtonElement = fixture.debugElement.query(By.css('#add-group-button')).nativeElement;
    button.click();
    fixture.detectChanges();

    const selects = fixture.debugElement.queryAll(By.css('select'));
    expect(selects.length).toBe(1);
  });

  it('it should not allow the user to select previosely slected columns', fakeAsync(() => {
    fixture.componentInstance.availableColumns = ['one', 'two', 'three'];

    clickButton(fixture, '#add-group-button');

    selectValue(fixture, '#group-select-0', 'one');

    clickButton(fixture, '#add-group-button');

    expect(getOptions(fixture, '#group-select-1')).toEqual(['two', 'three']);
  }));
});

function selectValue(fixture: ComponentFixture<any>, selector: string, value: string) {
  const select: HTMLSelectElement = fixture.debugElement.query(By.css(selector)).nativeElement;
  select.value = value;
  select.dispatchEvent(new Event('change'));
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
