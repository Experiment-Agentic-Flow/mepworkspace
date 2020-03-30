import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ScheduleItemsFacade } from 'libs/schedule-items/src/lib/+state/schedule-items/schedule-items.facade';
import { AssignScheduleComponent } from './assign-schedule.component';
import { DxDataGridModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { PicklistsFacade } from '@hcworkspace/persist';

describe('AssignScheduleComponent', () => {
  let component: AssignScheduleComponent;
  let fixture: ComponentFixture<AssignScheduleComponent>;

  beforeEach(async(() => {
    const scheduleItemsFacadeStub = <any>{
      unassignedScheduleItems$: of([]),
      loadUnassignedScheduleItems() { },
      setSelectedScheduleItems() { },
      SelectedScheduleItems$: of([]),
      resetUnassignedScheduleItems: () => {}
    };

    const picklistsFacadeStub = <any>{
      creating$: of(false)
    };

    TestBed.configureTestingModule({
      providers: [ 
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacadeStub },
        { provide: PicklistsFacade, useFactory: () => picklistsFacadeStub } ],
      declarations: [ AssignScheduleComponent ],
      imports: [ DxDataGridModule, DevextremeTestDoublesModule, DragDropModule ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignScheduleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
