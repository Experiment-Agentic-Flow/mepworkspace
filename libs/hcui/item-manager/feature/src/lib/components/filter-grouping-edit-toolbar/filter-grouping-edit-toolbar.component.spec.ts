import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { FilterGroupingEditToolbarComponent } from './filter-grouping-edit-toolbar.component';

describe('FilterGroupingEditComponent', () => {
  let component: FilterGroupingEditToolbarComponent;
  let fixture: ComponentFixture<FilterGroupingEditToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FilterGroupingEditToolbarComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FilterGroupingEditToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the Edit button on the toolbar when show edit is true ', () => {
    let editButtonElement = fixture.debugElement.query(By.css('#btnEdit'));

    expect(editButtonElement).toBeFalsy();

    component.showEdit = true;
    fixture.detectChanges();

    editButtonElement = fixture.debugElement.query(By.css('#btnEdit'));

    fixture.whenStable().then(() => {
      expect(editButtonElement).toBeTruthy();
    });
  });

  it('should call onEditClicked when the edit button is clicked ', () => {
    component.showEdit = true;
    spyOn(component, 'onEditClicked');
    fixture.detectChanges();

    let editButtonElement = fixture.debugElement.query(By.css('#btnEdit'));
    editButtonElement.triggerEventHandler('click', "test");
    
    fixture.whenStable().then(() => {
      expect(component.onEditClicked).toHaveBeenCalledWith("test");
    });
  });
  
  it('OnEditClicked() should emit editItemClicked ', () => {
    spyOn(component.editItemClicked, 'emit');
    
    component.onEditClicked("");

    expect(component.editItemClicked.emit).toHaveBeenCalled();
  });
});
