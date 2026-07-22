import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import { SingleLineDiagramComponent } from './singlelinediagram.component';
import { ProjectFacade } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { RouterModule } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ElectricalDomainAuthService } from 'libs/electricaldomain/common/data-access/src/lib/auth.services';
import { MockService } from 'ng-mocks';
import { WebViewService } from 'libs/electricaldomain/common/data-access/src/lib/web-view-service';
import { MepAuthenticateFacade } from 'libs/shared/platform/mep-authenticate/data-access/src/lib/+state/mep-authenticate.facade';

describe('SingleLineDiagramComponent', () => {
  let component: SingleLineDiagramComponent;
  let fixture: ComponentFixture<SingleLineDiagramComponent>;
  let authService: Partial<ElectricalDomainAuthService> = {
    getAccessToken: () => 'test-token',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SingleLineDiagramComponent],
      imports: [StoreModule.forRoot({}), RouterModule.forRoot([]), BrowserAnimationsModule],
      providers: [
        ProjectFacade,
        { provide: ElectricalDomainAuthService, useValue: authService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SingleLineDiagramComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
