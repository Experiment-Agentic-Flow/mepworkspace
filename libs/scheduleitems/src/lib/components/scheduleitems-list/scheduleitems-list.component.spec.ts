import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ScheduleItemsListComponent } from './scheduleitems-list.component';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { Directive, Input } from '@angular/core';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { of } from 'rxjs';
import { ScheduleitemsFacade } from '../../+state/scheduleitems/scheduleitems.facade';

describe('ScheduleItemsListComponent', () => {

  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }

  let component: ScheduleItemsListComponent;
  let fixture: ComponentFixture<ScheduleItemsListComponent>;

  beforeEach(async(() => {
    const scheduleitemsFacadeStub = <any>{
      allScheduleitems$: of(),
    };

    const translocoServiceStub: TranslocoService = <any>{
      translateObject() { return {}; },
      getActiveLang() {return ""},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false
      },
      langChanges$: of()
    }

    TestBed.configureTestingModule({
      imports: [ DevextremeTestDoublesModule, TranslocoTestingModule ],
      declarations: [ ScheduleItemsListComponent, BusyStubDirective ],
      providers: [
        { provide: ScheduleitemsFacade, useFactory: () => scheduleitemsFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ScheduleItemsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const facade: ScheduleitemsFacade = TestBed.get(ScheduleitemsFacade);
    facade.allScheduleitems$ = of(<any>[]);

    expect(component).toBeTruthy();
  });
});