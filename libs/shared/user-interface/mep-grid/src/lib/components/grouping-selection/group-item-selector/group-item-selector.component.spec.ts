import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DxSelectBoxComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { GroupItemSelectorComponent } from './group-item-selector.component';

describe('GroupItemSelectorComponent', () => {
  let fixture: ComponentFixture<GroupItemSelectorComponent>;
  let component: GroupItemSelectorComponent;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      declarations: [GroupItemSelectorComponent, MockComponent(DxSelectBoxComponent)],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupItemSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit selectionChanged event when a grouping selection has changed', () => {
    const selectionChangedSpy = jest.spyOn(component.selectionChanged, 'emit');

    component.index = 0;
    component.onValueChanged({ previousValue: 'id-1', value: 'id-2' });

    expect(selectionChangedSpy).toHaveBeenCalledWith({ index: 0, oldId: 'id-1', newId: 'id-2' });
  });

  it('should emit deleteItem event when deleting a grouping item', () => {
    component.index = 1;
    const deleteItemSpy = jest.spyOn(component.deleteItem, 'emit');

    component.deleteGrouping();

    expect(deleteItemSpy).toHaveBeenCalledWith(1);
  });
});
