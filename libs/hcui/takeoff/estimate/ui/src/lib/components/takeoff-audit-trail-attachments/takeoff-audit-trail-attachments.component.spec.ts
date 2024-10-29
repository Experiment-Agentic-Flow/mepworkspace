import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoPipe, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockDirective, MockPipe } from 'ng-mocks';
import { TakeoffAuditTrailAttachmentsComponent } from './takeoff-audit-trail-attachments.component';

describe('TakeoffAuditTrailAttachmentsComponent', () => {
  let component: TakeoffAuditTrailAttachmentsComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailAttachmentsComponent>;

  const translocoPipeStub = <any>{ transform() {} };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [
        TakeoffAuditTrailAttachmentsComponent,
        SliderPanelComponent,
        MockDirective(SpinnerDirective),
        MockPipe(TranslocoPipe, () => translocoPipeStub.transform()),
        MockDirective(CdkTrapFocus),
      ],
      providers: [
        { provide: TranslocoPipe, useFactory: () => translocoPipeStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailAttachmentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailAttachmentsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should close the slider when the form is canceled', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailAttachmentsComponent);
    const component = fixture.componentInstance;
    const formCanceledSpy = jest.spyOn(component.formCanceled, 'emit');
    fixture.detectChanges();

    component.onCancelForm();

    expect(formCanceledSpy).toHaveBeenCalled();
  });
  it('should call onSliderOpen without errors', () => {
    expect(() => component.onSliderOpen()).not.toThrow();
  });
});
