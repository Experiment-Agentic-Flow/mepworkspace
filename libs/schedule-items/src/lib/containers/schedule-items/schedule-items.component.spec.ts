import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { ScheduleItemsComponent } from './schedule-items.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ScheduleItemsListComponent } from '../../components/schedule-items-list/schedule-items-list.component';

describe('ScheduleItemsComponent', () => {
  let component: ScheduleItemsComponent;
  let fixture: ComponentFixture<ScheduleItemsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ TranslocoTestingModule ],
      declarations: [
        ScheduleItemsComponent,
        MockComponent(ScheduleItemsListComponent)
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ScheduleItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});