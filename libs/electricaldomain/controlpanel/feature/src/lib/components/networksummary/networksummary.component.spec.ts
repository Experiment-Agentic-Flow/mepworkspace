import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkSummaryComponent } from './networksummary.component';
import { StoreModule } from '@ngrx/store';
import { RouterModule } from '@angular/router';
import { ProjectFacade } from '@hcworkspace/electricaldomain/controlpanel/data-access';

describe('ProjectSummaryComponent', () => {
  let component: NetworkSummaryComponent;
  let fixture: ComponentFixture<NetworkSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NetworkSummaryComponent],
      imports: [StoreModule.forRoot({}), RouterModule.forRoot([])],
      providers: [ProjectFacade]
    }).compileComponents();

    fixture = TestBed.createComponent(NetworkSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
