import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from '../menu/menu-definition';
import { AllEstimatesMenuService } from './all-estimates-menu.service';
import { Menu } from '@hcworkspace/shared/application/navigation/model';

describe('AllEstimatesMenuService', () => {
  const menuDefinitionStub = {
    allEstimates() {
      return { id: 'menuAllEstimates' } as Menu;
    },
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        AllEstimatesMenuService,
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
      ],
    })
  );

  it('should be created', () => {
    const subject = TestBed.inject(AllEstimatesMenuService);
    expect(subject).toBeTruthy();
  });

  it('should return the menu definition', () => {
    const subject = TestBed.inject(AllEstimatesMenuService);

    const emissions = [];
    subject.allEstimatesManagement$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0][0].id).toBe('menuAllEstimates');
  });
});
