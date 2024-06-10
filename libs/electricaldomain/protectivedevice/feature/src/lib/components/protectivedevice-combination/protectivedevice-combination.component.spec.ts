import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { ProtectivedeviceCombinationComponent } from './protectivedevice-combination.component';

describe('ProtectivedeviceCombinationComponent', () => {
  let component: ProtectivedeviceCombinationComponent;
  let fixture: ComponentFixture<ProtectivedeviceCombinationComponent>;
  let protectivedeviceFacadeStub: ProtectivedeviceFacade;

  beforeEach(async () => {
    protectivedeviceFacadeStub = MockService(ProtectivedeviceFacade);
    await TestBed.configureTestingModule({
      imports: [ProtectivedeviceCombinationComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })
      ],
      providers: [{ provide: ProtectivedeviceFacade, protectivedeviceFacadeStub }, provideMockStore()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProtectivedeviceCombinationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
