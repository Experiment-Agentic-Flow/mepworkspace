import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ProjectIdGuard } from './project-id.guard';
import { FmsconnectFacade } from '@hcworkspace/fmsconnect/data-access';

describe('ProjectIdGuard', () => {
  let guard: ProjectIdGuard;
  let fmsconnectFacade: Partial<FmsconnectFacade> = null;
  beforeEach(() => {
    fmsconnectFacade = {
      setExplorerConfig: jasmine.createSpy('FmsconnectFacade.setExplorerConfig'),
    };

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        ProjectIdGuard, 
        { 
          provide: FmsconnectFacade,
           useFactory: () => fmsconnectFacade 
        }
      ],
    });
    guard = TestBed.inject(ProjectIdGuard);
    guard.window = <any>{
      location: {
        _href: 'http://localhost/currentUrl',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should activate the route if the project id is not null', () => {
      const projectid = 'test-project-id';
      const explorerConfig = {
        projectId: projectid,
        folderId: ''
      }
      let result = guard.canActivate({ queryParams: { projectid } } as any);

      expect(fmsconnectFacade.setExplorerConfig).toHaveBeenCalledWith(explorerConfig);
      expect(guard.window.location.href).toEqual('http://localhost/currentUrl');
      expect(result).toBeTruthy();
    });

    it('should activate the route if the project id is undefined', () => {
      const projectId = undefined;

      let result = guard.canActivate({ queryParams: { projectId } } as any);

      expect(fmsconnectFacade.setExplorerConfig).not.toHaveBeenCalled();
      expect(guard.window.location.href).toEqual('http://localhost/currentUrl');
      expect(result).toBeTruthy();
    });
  });
});
