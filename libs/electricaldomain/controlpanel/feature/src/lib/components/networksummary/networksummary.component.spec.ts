import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { NetworkSummaryComponent } from './networksummary.component';
import { StoreModule } from '@ngrx/store';
import { RouterModule } from '@angular/router';
import { ProjectFacade } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { NetworkSummary } from '../projectsummary/projectsummary.component';
import { By } from '@angular/platform-browser';

describe('NetworkSummaryComponent', () => {
  let component: NetworkSummaryComponent;
  let fixture: ComponentFixture<NetworkSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NetworkSummaryComponent],
      imports: [StoreModule.forRoot({}), RouterModule.forRoot([])],
      providers: [ProjectFacade,
        provideZoneChangeDetection()
      ]
    }).compileComponents();

  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NetworkSummaryComponent);
    component = fixture.componentInstance;
    const expectedNetwork = new NetworkSummary();
    expectedNetwork.Components = [];
    expectedNetwork.Connections = [];
    component.network = expectedNetwork;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
