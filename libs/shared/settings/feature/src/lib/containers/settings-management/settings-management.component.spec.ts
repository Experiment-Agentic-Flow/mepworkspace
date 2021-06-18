import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { SettingsManagementComponent } from './settings-management.component';
import { StateService } from '../../application-services/state.service';

describe('SettingsManagementComponent', () => {
  let component: SettingsManagementComponent;
  let fixture: ComponentFixture<SettingsManagementComponent>;
  @Component({ selector: 'mep-user-settings', template: '' })
  class MockUserSettingsManagementComponent {
    @Input() userSettingsViewModel;
    @Output() userSettingSavedEvent: EventEmitter<any> = new EventEmitter<any>();
  }
  beforeEach(async () => {
    const stateServiceStub = <any>{
      userAppData$: of(''),
      saveUserAppSettings() { }
    };
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientTestingModule
      ],
      declarations: [SettingsManagementComponent, MockUserSettingsManagementComponent],
      providers: [

        { provide: StateService, useFactory: () => stateServiceStub },
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges()', () => {
    it('should call userAppData from application settings and get data', async(() => {
      const user = {
        id: '2',
          value: {
            canvasSettings: {
              verticalLength: '',
              adderValue: 0,
              showOnDrawing: true
            }
          }
      };
      component.userSettingsViewModel = user;

      const stateService = TestBed.inject(StateService);
      stateService.userAppData$ = of(user);
      component.ngOnInit();
      expect(component.userSettingsViewModel == user).toBeTruthy();
    }));

    it('should call userAppData from application settings and getting no data so  assign default values', async(() => {
      const user = { id: '2', value: null };
      component.userSettingsViewModel = user;

      const stateService = TestBed.inject(StateService);
      stateService.userAppData$ = of(user);
      component.ngOnInit();
      expect(component.userSettingsViewModel == user).toBeFalsy();
    }));

    it('should call onUserSettingSaved', () => {
      const user = {
        id: '2', value: {
          verticalLength: 'Adder',
          adderValue: 10,
          showOnDrawing: true
        }
      };
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'saveUserAppSettings').and.returnValue(of(user));
      component.onUserSettingSaved(user);
      expect(stateService.saveUserAppSettings).toHaveBeenCalled();
    });

  });

});

