import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { ProtectivedeviceSelectorComponent } from './protectivedevice-selector.component';

describe('ProtectivedeviceSelectorComponent', () => {
  let component: ProtectivedeviceSelectorComponent;
  let fixture: ComponentFixture<ProtectivedeviceSelectorComponent>;
  let protectivedeviceFacadeStub: ProtectivedeviceFacade;

  function createComponent() {
    fixture = TestBed.createComponent(ProtectivedeviceSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(async () => {
    protectivedeviceFacadeStub = MockService(ProtectivedeviceFacade);
    await TestBed.configureTestingModule({
      imports: [ProtectivedeviceSelectorComponent, BrowserAnimationsModule, RouterModule.forRoot([])],
      providers: [{ provide: ProtectivedeviceFacade, protectivedeviceFacadeStub }, provideMockStore()]
    }).compileComponents();
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });
});
