import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ScheduleItemsFacade } from 'libs/schedule-items/src/lib/+state/schedule-items/schedule-items.facade';
import { AssignScheduleComponent } from './assign-schedule.component';
import { DxDataGridModule } from 'devextreme-angular';
import { of } from 'rxjs';

describe('AssignScheduleComponent', () => {
  let component: AssignScheduleComponent;
  let fixture: ComponentFixture<AssignScheduleComponent>;

  beforeEach(async(() => {
    const scheduleItemsFacadeStub = <any>{
      unassignedScheduleItems$: of(),
      loadUnassignedScheduleItems() { },
    };

    TestBed.configureTestingModule({
      providers: [ { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacadeStub } ],
      declarations: [ AssignScheduleComponent ],
      imports: [ DxDataGridModule ]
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
