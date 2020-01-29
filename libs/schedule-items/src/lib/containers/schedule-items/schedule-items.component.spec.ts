import { async, ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { ScheduleItemsComponent } from './schedule-items.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ScheduleItemsListComponent } from '../../components/schedule-items-list/schedule-items-list.component';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { ScheduleItemsFacade } from '../../+state/schedule-items/schedule-items.facade';

describe('ScheduleItemsComponent', () => {
  let component: ScheduleItemsComponent;
  let fixture: ComponentFixture<ScheduleItemsComponent>;

  beforeEach(async(() => {
    const scheduleItemsFacadeStub = <any>{
      scheduleItems$: of(),
      scheduleItemTypes$: of(),
      loadAll() { },
      saveScheduleItem() { }
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        ScheduleItemsComponent,
        MockComponent(ScheduleItemsListComponent)
      ],
      providers: [
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacadeStub },
        {
          provide: StateService, useValue: {
            estimateName$: of()
          }
        }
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

  it('should call exportToExcel() when the export button is clicked', fakeAsync(async () => {
    const stateService: StateService = TestBed.get(StateService);

    stateService.estimateName$ = of('estimate-name');
    component.showExportOption$ = of(true);  // For *ngIf test
    fixture.detectChanges();

    const exportSpy = spyOn(component.scheduleItemsListComponent, 'exportToExcel');

    const exportButton = fixture.debugElement.query(By.css('[data-test="export-button"]')).nativeElement;
    await exportButton.click();
    flush();

    expect(exportSpy).toHaveBeenCalled();
  }));
});