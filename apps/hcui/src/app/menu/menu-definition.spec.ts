import { TestBed, inject } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { MenuDefinition } from './menu-definition';
import { signal } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';

describe('Service: MenuDefinition', () => {
  let featureFlagsApi: FeatureFlagsApi;
  const translocoService = {};
  beforeEach(() => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });
    TestBed.configureTestingModule({
      providers: [
        MenuDefinition,
        { provide: TranslocoService, useFactory: () => translocoService },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
      ],
    });
  });

  it('should create', inject([MenuDefinition], (service: MenuDefinition) => {
    expect(service).toBeTruthy();
  }));

  it(`should provide the estimates menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.estimates();
    expect(data.link).toEqual('/estimates');
    expect(data.icon).toEqual('icon-estimates.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuEstimates');
  });

  it(`should provide the estimates home menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.estimatesHome();
    expect(data.link).toEqual('/estimates');
    expect(data.icon).toEqual('icon-estimates-home.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuEstimates');
  });

  it(`should provide the attachments menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.attachments();
    expect(data.link).toEqual('/attachments');
    expect(data.icon).toEqual('icon-document-manager.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuDocumentManager');
  });

  it(`should provide the designations menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.designations();
    expect(data.link).toEqual('/designations');
    expect(data.icon).toEqual('icon-designations.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuDesignations');
  });


  it(`should provide the drawings menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.drawings();
    expect(data.link).toEqual('/drawings');
    expect(data.icon).toEqual('icon-drawings.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuDrawings');
  });

  it(`should provide the graphicalTakeoff menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.graphicalTakeoff();
    expect(data.link).toEqual('/graphical-takeoff');
    expect(data.icon).toEqual('icon-takeoff.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuGraphicalTakeoff');
  });

  it(`should provide the estimateTakeoff menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.estimateTakeoff();
    expect(data.link).toEqual('/estimate-takeoff');
    expect(data.icon).toEqual('icon-takeoff.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuEstimateTakeoff');
  });

  it(`should provide the summary menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.summary();
    expect(data.link).toEqual('/summary');
    expect(data.icon).toEqual('icon-summary.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuSummary');
  });

  it(`should provide the assemblies menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.assemblies();
    expect(data.link).toEqual('/assemblies');
    expect(data.icon).toEqual('icon-submenu.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuAssemblies');
  });

  it(`should provide the itemLibrary menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.itemLibrary();
    expect(data.link).toEqual('/mycontent/item-library');
    expect(data.icon).toEqual('icon-submenu.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuItemLibrary');
  });

  it(`should provide the favorites menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.favorites();
    expect(data.link).toEqual('/mycontent/favorite-lists');
    expect(data.icon).toEqual('icon-submenu.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuFavorites');
  });

  it(`should provide the myContent menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.myContent();
    expect(data.link).toEqual('/mycontent');
    expect(data.icon).toEqual('icon-mycontent.svg');
    expect(data.items.length).toEqual(4);
    expect(data.id).toEqual('menuMycontent');
  });

  it(`should provide the myDistributors menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.myDistributors();
    expect(data.link).toEqual('/mydistributors');
    expect(data.icon).toEqual('icon-my-distributors.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuMyDistributors');
  });

  it(`should provide the contacts menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.contacts();
    expect(data.link).toEqual('/contacts');
    expect(data.icon).toEqual('icon-contacts.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuContacts');
  });

  it(`should provide the settings menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.settings();
    expect(data.link).toEqual('/settings');
    expect(data.icon).toEqual('icon-settings.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuSettings');
  });

  it(`should provide the labour menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.labor();
    expect(data.link).toEqual('/estimate-closeout/labor');
    expect(data.icon).toEqual('icon-submenu.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuLabor');
  });

  it(`should provide the prelims menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.prelims();
    expect(data.link).toEqual('/estimate-closeout/general-expenses');
    expect(data.icon).toEqual('icon-submenu.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuGeneralExpenses');
  });

  it(`should provide the rentalEquipment menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.rentalEquipment();
    expect(data.link).toEqual('/estimate-closeout/rental-equipment');
    expect(data.icon).toEqual('icon-submenu.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuRentalEquipment');
  });

  it(`should provide the subContractors menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.subContractors();
    expect(data.link).toEqual('/estimate-closeout/sub-contractors');
    expect(data.icon).toEqual('icon-submenu.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuSubContractors');
  });

  it(`should provide the quotes menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.quotes();
    expect(data.link).toEqual('/estimate-closeout/quotes');
    expect(data.icon).toEqual('icon-submenu.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuQuotes');
  });

  it(`should provide the finalPricing menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.finalPricing();
    expect(data.link).toEqual('/estimate-closeout/final-pricing');
    expect(data.icon).toEqual('icon-submenu.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuFinalPricing');
  });

  describe('menuCloseout', () => {
    it(`should provide the closeout menu item`, () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'caption';
      };

      const definitions = TestBed.inject(MenuDefinition);
      const data = definitions.closeout();
      expect(data.link).toEqual('/estimate-closeout');
      expect(data.icon).toEqual('icon-closeout.svg');
      expect(data.items.length).toEqual(5);
      expect(data.id).toEqual('menuCloseout');
    });

    it(`should provide the closeout menu item with quotes when the user has the DEV_TruEst_Quotes feature enabled`, () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'caption';
      };
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'DEV_TruEst_Quotes') {
          return signal(true);
        }
        else return signal(false);
      });

      const definitions = TestBed.inject(MenuDefinition);
      const data = definitions.closeout();
      expect(data.link).toEqual('/estimate-closeout');
      expect(data.icon).toEqual('icon-closeout.svg');
      expect(data.items.length).toEqual(6);
      expect(data.items[4].link).toEqual('/estimate-closeout/quotes');
      expect(data.id).toEqual('menuCloseout');
    });

    it(`should provide the closeout menu item with cost-allocation when the user has the TruEst_CostAllocation feature enabled`, () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'caption';
      };
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_CostAllocation') {
          return signal(true);
        }
        else return signal(false);
      });

      const definitions = TestBed.inject(MenuDefinition);
      const data = definitions.closeout();
      expect(data.link).toEqual('/estimate-closeout');
      expect(data.icon).toEqual('icon-closeout.svg');
      expect(data.items.length).toEqual(6);
      expect(data.items[5].id).toEqual('menuCostAllocation');
      expect(data.items[5].link).toEqual('/estimate-closeout/cost-allocation');
      expect(data.id).toEqual('menuCloseout');
    });

    it(`should provide the closeout menu item with bid-breakdown when the user has the TruEst_BidBreakdown feature enabled`, () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'caption';
      };
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_BidBreakdown') {
          return signal(true);
        }
        else return signal(false);
      });

      const definitions = TestBed.inject(MenuDefinition);
      const data = definitions.closeout();
      expect(data.link).toEqual('/estimate-closeout');
      expect(data.icon).toEqual('icon-closeout.svg');
      expect(data.items.length).toEqual(6);
      expect(data.items[5].id).toEqual('menuBidBreakdown');
      expect(data.items[5].link).toEqual('/estimate-closeout/bid-breakdowns');
      expect(data.id).toEqual('menuCloseout');
    });

    it(`should not provide the closeout menu item with bid-breakdown when the user has the TruEst_BidBreakdown feature disabled`, () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'caption';
      };
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        return signal(false);
      });

      const definitions = TestBed.inject(MenuDefinition);
      const data = definitions.closeout();
      expect(data.link).toEqual('/estimate-closeout');
      expect(data.icon).toEqual('icon-closeout.svg');
      expect(data.items.length).toEqual(5);
      expect(data.items.every(item => item.id !== 'menuBidBreakdown')).toBeTruthy();
      expect(data.id).toEqual('menuCloseout');
    });
  });

  it(`should provide the oldCloseout menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.oldCloseout();
    expect(data.link).toEqual('/closeout');
    expect(data.icon).toEqual('icon-closeout.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuCloseout');
  });

  it(`should provide the projects menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.projects();
    expect(data.link).toEqual('/projects');
    expect(data.icon).toEqual('icon-project.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuProjects');
  });

  it(`should provide the all estimates menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.allEstimates();
    expect(data.link).toEqual('/all-estimates');
    expect(data.icon).toEqual('icon-all-estimates.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuAllEstimates');
  });

  it(`should provide the menu separator`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.separator();
    expect(data.isSeparator).toBeTruthy();
  });

  it('should provide the companyWBS menu item', () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.companyWBS();
    expect(data.link).toEqual('/mycontent/companywbs');
    expect(data.icon).toEqual('icon-submenu.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuCompanyWBS');
  });

  it('should provide the estimateWBS menu item', () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.estimateWBS();
    expect(data.link).toEqual('/estimatewbs');
    expect(data.icon).toEqual('icon-filter-list.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuEstimateWBS');
  });

   it(`should provide the cost-allocation menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.costAllocation();
    expect(data.link).toEqual('/estimate-closeout/cost-allocation');
    expect(data.icon).toEqual('icon-submenu.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuCostAllocation');
  });
});
