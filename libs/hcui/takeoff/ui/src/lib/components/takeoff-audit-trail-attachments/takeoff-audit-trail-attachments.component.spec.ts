import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemQuantityComponent } from '@hcworkspace/hcui/shared/ui';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { BusyDirective } from '@hcworkspace/shared/legacy/utils-common';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslocoPipe, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockDirective, MockPipe } from 'ng-mocks';
import { AssemblyDetailsComponent } from '../assembly-details/assembly-details.component';
import { TakeoffAuditTrailAttachmentsComponent } from './takeoff-audit-trail-attachments.component';

describe('TakeoffAuditTrailAttachmentsComponent', () => {
  let component: TakeoffAuditTrailAttachmentsComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailAttachmentsComponent>;

  const translocoPipeStub = <any>{ transform() {} };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [
        TakeoffAuditTrailAttachmentsComponent,
        SliderPanelComponent,
        MockDirective(SpinnerDirective),
        MockDirective(BusyDirective),
        MockPipe(TranslocoPipe, () => translocoPipeStub.transform()),
        MockDirective(CdkTrapFocus),
      ],
      providers: [
        { provide: TranslocoPipe, useFactory: () => translocoPipeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
    const formCanceledSpy = spyOn(component.formCanceled, 'emit');
    fixture.detectChanges();

    component.onCancelForm();

    expect(formCanceledSpy).toHaveBeenCalled();
  });
});
