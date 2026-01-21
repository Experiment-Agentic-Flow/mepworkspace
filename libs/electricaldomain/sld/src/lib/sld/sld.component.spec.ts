import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SldComponent } from './sld.component';
import { ActivatedRoute, ActivatedRouteSnapshot, Router } from '@angular/router';
import { ProjectFacade } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { ElectricalDomainAuthService } from 'libs/electricaldomain/common/data-access/src/lib/auth.services';
import { DataSet, Network } from 'vis-network/standalone';

describe('SldComponent', () => {
  let component: SldComponent;
  let fixture: ComponentFixture<SldComponent>;
  let mockProjectFacade: Partial<ProjectFacade>;
  let mockStore: Partial<Store>;
  let mockRouter: Partial<Router>;
  let mockActivatedRoute: Partial<ActivatedRoute>;
  let mockAuthService: Partial<ElectricalDomainAuthService>;

  beforeEach(async () => {
    mockProjectFacade = {
      isLoaded$: of(true),
      fetchedProject$: of({
        components: {
          '1': { Id: '1', Name: 'Component 1', Discriminator: 'Supply' },
          '2': { Id: '2', Name: 'Component 2', Discriminator: 'Cable' },
        },
        connections: [
          { component1Id: '1', component2Id: '2', component1ConnectorId: 'A', component2ConnectorId: 'B' },
        ],
      }),
    };

    mockStore = {
      dispatch: jest.fn(),
    };

    mockRouter = {
      navigate: jest.fn(),
    };

    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: jest.fn().mockReturnValue('123'),
          has: function (name: string): boolean {
            throw new Error('Function not implemented.');
          },
          getAll: function (name: string): string[] {
            throw new Error('Function not implemented.');
          },
          keys: []
        },
        url: [],
        params: {},
        queryParams: {},
        fragment: null,
        data: {},
        outlet: '',
        component: null,
        routeConfig: null,
        title: undefined,
        root: new ActivatedRouteSnapshot,
        parent: null,
        firstChild: null,
        children: [],
        pathFromRoot: [],
        queryParamMap: {
          has: function (name: string): boolean {
            throw new Error('Function not implemented.');
          },
          get: function (name: string): string | null {
            throw new Error('Function not implemented.');
          },
          getAll: function (name: string): string[] {
            throw new Error('Function not implemented.');
          },
          keys: []
        }
      },
      params: of({ projectId: '123' }),
    };

    mockAuthService = {
      getAccessToken: jest.fn().mockReturnValue('mock-token'),
    };

    await TestBed.configureTestingModule({
      imports: [SldComponent],
      providers: [
        { provide: ProjectFacade, useValue: mockProjectFacade },
        { provide: Store, useValue: mockStore },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: ElectricalDomainAuthService, useValue: mockAuthService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the project on ngOnInit', () => {
    const initializeProjectSpy = jest.spyOn(component, 'initializeProject');
    component.ngOnInit();
    expect(initializeProjectSpy).toHaveBeenCalledWith('123');
  });
});