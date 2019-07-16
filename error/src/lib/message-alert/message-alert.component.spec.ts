import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService, } from '@ngx-translate/core';
import { MessageAlertComponent } from './message-alert.component';
import { TranslateModule } from '@ngx-translate/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ErrorHandlerService } from 'libs/es/element-selector-shell/src/lib/error-handler.service';
import { Subscription } from 'rxjs';

describe('ErrorHandlerComponent', () => {
  let component: MessageAlertComponent;
  let fixture: ComponentFixture<MessageAlertComponent>;
  let sub: Subscription;
  let service: TranslateService;
  let spy: jasmine.Spy;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot(), HttpClientTestingModule],
      declarations: [MessageAlertComponent],
      providers: [ErrorHandlerService]
    })
      .compileComponents();
    sub = new Subscription();

  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MessageAlertComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    service = TestBed.get(TranslateService);
    spy = spyOn(service, "use").and.callThrough();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create component', () => {
    expect((component as any).service).toBeTruthy();
  });

  // spyOn(sub,"unsubscribe").and.callThrough();
  it('unsubscribes when destroyed', () => {
    let spy = spyOn(component.sub, "unsubscribe");
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("when subscribe is null", () => {
    component.sub = null;
    component.ngOnDestroy();
    expect(component.sub).toBeNull();
  })


  it('should use default language', () => {
    spyOn(service, "getBrowserLang").and.returnValue('fr')
    fixture = TestBed.createComponent(MessageAlertComponent);
    component = fixture.componentInstance;
    expect(spy).toHaveBeenCalledWith(service.getDefaultLang());
  });
});
