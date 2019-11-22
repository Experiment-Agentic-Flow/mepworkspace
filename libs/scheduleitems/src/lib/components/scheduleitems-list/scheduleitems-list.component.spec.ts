import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ScheduleItemsListComponent } from './scheduleitems-list.component';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { Directive, Input } from '@angular/core';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { of } from 'rxjs';

describe('ScheduleItemsListComponent', () => {

  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }

  let component: ScheduleItemsListComponent;
  let fixture: ComponentFixture<ScheduleItemsListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ DevextremeTestDoublesModule, TranslocoTestingModule ],
      declarations: [ ScheduleItemsListComponent, BusyStubDirective ],
      providers: [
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

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});