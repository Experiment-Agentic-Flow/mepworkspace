import { TestBed, waitForAsync } from '@angular/core/testing';
import { StateService } from '../application-services/state.service';
import { MenuTypeResolverService } from './menu-type-resolver.service';

describe('MenuTypeResolver', () => {
  const stateServiceStub = <any>{
    menuType: 'menuType',
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [],
        declarations: [],
        providers: [{ provide: StateService, useFactory: () => stateServiceStub }],
      }).compileComponents();
    })
  );

  it('should be created', () => {
    const service: MenuTypeResolverService = TestBed.inject(MenuTypeResolverService);
    expect(service).toBeTruthy();
  });

  it('should resolve menuType', () => {
    const service: MenuTypeResolverService = TestBed.inject(MenuTypeResolverService);
    
    var res = service.resolve();
    expect(res).toEqual('menuType');
  });
});
