import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { ChooseCrewComponent } from './choose-crew.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';

describe('ChooseCrewComponent', () => {
  let component: ChooseCrewComponent;
  let fixture: ComponentFixture<ChooseCrewComponent>;

  beforeEach(waitForAsync(() => {

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        UiCommonModule,
        TranslocoTestingModule
      ],
      declarations: [
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChooseCrewComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

});
