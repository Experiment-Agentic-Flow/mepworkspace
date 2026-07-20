import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { DataSharingConfig } from '@hcworkspace/analytics-portal/data-sharing';
import { IdentityService } from '../../../services/identity.service';
import { MockIdentityService } from '../../../../testing/mocks/mock-identity-service';
import { MockStateService } from '../../../../testing/mocks/mock-state.service';
import { ModalModule } from 'ngx-bootstrap/modal';
import { CustomScrollDirective } from '../../../../../src/app/directives/custom-scroll.directive';
import { TermsOfServiceComponent } from '../../../../../src/app/shared/terms-of-service/terms-of-service.component';
import { StateService } from '../../../services/state.service';

import { TermsComponent } from './terms.component';

describe('TermsComponent', () => {
  let component: TermsComponent;
  let fixture: ComponentFixture<TermsComponent>;
  const config: DataSharingConfig = {} as any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TermsComponent, TermsOfServiceComponent, CustomScrollDirective],
      providers: [
        { provides: IdentityService, useClass: MockIdentityService },
        { provide: DataSharingConfig, useFactory: () => config },
        { provide: StateService, useClass: MockStateService },
        provideZoneChangeDetection(),
      ],
      imports: [ModalModule.forRoot(), HttpClientTestingModule, RouterModule.forRoot([])],
    });
    fixture = TestBed.createComponent(TermsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call stateService.setHideHeaderFooterAndNav on ngOnDestroy', () => {
    const spy = jest.spyOn(component.stateService, 'setHideHeaderFooterAndNav');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });
});
