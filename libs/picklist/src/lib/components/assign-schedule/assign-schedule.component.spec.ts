import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { AssignScheduleComponent } from './assign-schedule.component';
import { DxDataGridModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { PickListViewModel } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { PicklistsFacade } from '@hcworkspace/hcui/picklist/data-access';

describe('AssignScheduleComponent', () => {
  let component: AssignScheduleComponent;
  let fixture: ComponentFixture<AssignScheduleComponent>;

  const mockSelectedScheduleItems: PickListViewModel[] = [
    {
      id: 'mockid1',
      context: null,
      name: 'mock item',
      used: true,
      imageBase64: 'string',
      estimateId: 'string',
      tid: 'string',
      parts: null,
      systemOrder: null,
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null,
      industry: null
    }
  ];

  const newMockItem: PickListViewModel = {
    id: 'mockid2',
    context: null,
    name: 'mock item 2',
    used: true,
    imageBase64: 'string',
    estimateId: 'string',
    tid: 'string',
    parts: null,
    systemOrder: null,
    createdDate: null,
    modifiedDate: null,
    jobItem: false,
    discriminator: null,
    industry: null
  };

  const previouslySelectedMockItem: PickListViewModel = {
    id: 'mockid1',
    context: null,
    name: 'mock item',
    used: true,
    imageBase64: 'string',
    estimateId: 'string',
    tid: 'string',
    parts: null,
    systemOrder: null,
    createdDate: null,
    modifiedDate: null,
    jobItem: false,
    discriminator: null,
    industry: null
  };

  beforeEach(async(() => {
    const scheduleItemsFacadeStub = <any>{
      unassignedScheduleItems$: of([]),
      loadUnassignedScheduleItems() {},
      setSelectedScheduleItems() {},
      SelectedScheduleItems$: of([]),
      resetUnassignedScheduleItems: () => {}
    };

    const picklistsFacadeStub = <any>{
      creating$: of(false)
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacadeStub },
        { provide: PicklistsFacade, useFactory: () => picklistsFacadeStub }
      ],
      declarations: [AssignScheduleComponent],
      imports: [DxDataGridModule, DevextremeTestDoublesModule, DragDropModule, TranslocoTestingModule]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignScheduleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set a selected schedule item', () => {
    component.selectedScheduleItems = [];
    expect(component.selectedScheduleItems.length).toBe(0);
    component.selectScheduleItemClick({ event: 'mockevent' }, newMockItem);
    expect(component.selectedScheduleItems.length).toBe(1);
  });

  it('should remove a previously selected schedule item', () => {
    component.selectedScheduleItems = mockSelectedScheduleItems;
    component.selectScheduleItemClick({ event: 'mockevent' }, previouslySelectedMockItem);
    expect(component.selectedScheduleItems.length).toBe(0);
  });
});
