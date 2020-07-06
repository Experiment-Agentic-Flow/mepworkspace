import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateWbsComponent } from './estimate-wbs.component';
import { MoreMenuComponent, PrimaryButtonComponent } from '@hcworkspace/twine-libraries';
import { of } from 'rxjs';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { SystemwbsesFacade, TwinePersistConfigService } from '@hcworkspace/twine-persist';


describe('EstimateWbsComponent', () => {
  let component: EstimateWbsComponent;
  let fixture: ComponentFixture<EstimateWbsComponent>;

  beforeEach(async(() => {
    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return of([]);
      },
      clearSelectedWbsTypes() { }
    };
    
    TestBed.configureTestingModule({
      declarations: [ EstimateWbsComponent, MoreMenuComponent, PrimaryButtonComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        { provide: TwinePersistConfigService, useValue: {} }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateWbsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
