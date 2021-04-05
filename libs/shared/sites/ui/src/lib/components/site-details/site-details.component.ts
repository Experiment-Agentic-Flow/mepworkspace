import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { Site } from '@hcworkspace/data-models/contract-management-models';
import { combineLatest, Observable } from 'rxjs';
import { custom } from 'devextreme/ui/dialog';
import { CanComponentDeactivate } from '@hcworkspace/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { filter, map, takeWhile } from 'rxjs/operators';
import {CountrySelectComponent} from '@hcworkspace/shared/ui';

@Component({
  selector: 'mep-site-details',
  templateUrl: './site-details.component.html',
  styleUrls: ['./site-details.component.scss']
})
export class SiteDetailsComponent implements OnInit, AfterViewInit, OnDestroy, CanComponentDeactivate {
  @ViewChild('okSiteButton', { static: false }) okSiteButton: ElementRef;
  @ViewChild('sitesPageTitle', { static: false }) sitesPageTitle: ElementRef;
  @ViewChild(CountrySelectComponent) countrySelectComponent: CountrySelectComponent;

  siteForm: FormGroup;
  isBusy$: Observable<boolean>;
  safeForDeactivate = true;
  alive = true;
  isSubmitted: boolean;
  country: { code: string; name: any };

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private sitesFacade: SitesFacade,
    private translocoService: TranslocoService,
    private route: ActivatedRoute
  ) {}

  ngOnDestroy(): void {
    this.alive = false;
  }

  ngAfterViewInit(): void {
    if (this.siteForm.get('id').value) {
      this.okSiteButton.nativeElement.textContent = this.translocoService.translate('sites.save');
      this.sitesPageTitle.nativeElement.textContent = this.translocoService.translate('sites.editSite');
    } else {
      this.okSiteButton.nativeElement.textContent = this.translocoService.translate('sites.create');
      this.sitesPageTitle.nativeElement.textContent = this.translocoService.translate('sites.createNewSite');
    }

    this.siteForm.valueChanges.pipe(takeWhile(() => this.alive)).subscribe(() => {
      this.safeForDeactivate = false;
    });
  }

  canDeactivate(): Promise<boolean> | boolean {
    if (this.safeForDeactivate === true) {
      return true;
    } else {
      const result = custom({
        title: this.translocoService.translate('sites.discardChanges'),
        messageHtml: this.translocoService.translate('sites.discardChangesWarningMessage'),
        buttons: [
          {
            text: this.translocoService.translate('sites.cancel'),
            onClick: e => {
              return false;
            }
          },
          {
            text: this.translocoService.translate('sites.discard'),
            elementAttr: { class: 'modal-blue-button' },
            onClick: e => {
              return true;
            }
          }
        ],
        showTitle: true
      }).show();

      return result.then((dialogResult: any) => {
        if (dialogResult) {
          return true;
        }
      });
    }
  }

  ngOnInit() {
    combineLatest([this.sitesFacade.sites$, this.sitesFacade.loadedSitesStatus$])
      .pipe(
        filter(([_, loaded]) => loaded),
        map(([allSites, _]) => {
          let site: Site = {
            id: '',
            name: '',
            addressLine1: '',
            addressLine2: '',
            city: '',
            country: '',
            postalCode: '',
            stateProvince: ''
          };

          const foundSite = allSites.find(item => item.id === this.route.snapshot.queryParams.id);
          if (foundSite) {
            site = foundSite;
            if (Object.keys(this.translocoService.translateObject('countries')).includes(site.country)) {
              const translatedCountryName = this.translocoService.translate(`countries.${site.country}`);
              this.country = { code: site.country, name: translatedCountryName };
            }
          }

          return this.formBuilder.group({
            id: site.id,
            siteDetails: this.formBuilder.group({
              name: [site.name, [this.whitespaceValidator]]
            }),
            address: this.formBuilder.group({
              addressLine1: site.addressLine1,
              addressLine2: site.addressLine2,
              city: site.city,
              stateProvince: site.stateProvince,
              postalCode: site.postalCode,
              country: site.country
            })
          });
        }),
        takeWhile(() => this.alive)
      )
      .subscribe(userForm => {
        this.siteForm = userForm;
      });

    this.isBusy$ = this.sitesFacade.isBusy$;
  }

  onCancel() {
    this.router.navigate(['sites']);
  }

  onSubmit() {
    if (this.siteForm.invalid) {
      return;
    }
    const site: Site = {
      id: this.siteForm.get('id').value,
      name: this.siteForm.get('siteDetails.name').value.trim(),
      addressLine1: this.siteForm.get('address.addressLine1').value.trim(),
      addressLine2: this.siteForm.get('address.addressLine2').value.trim(),
      city: this.siteForm.get('address.city').value.trim(),
      stateProvince: this.siteForm.get('address.stateProvince').value.trim(),
      postalCode: this.siteForm.get('address.postalCode').value.trim(),
      country: this.siteForm.get('address.country').value.trim()
    };
    this.sitesFacade.saveSite(site);
    this.safeForDeactivate = true;
    this.isSubmitted = true;
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }

  onSelectedCountryChanged(event) {
    this.siteForm.get('address.country').setValue(event);
  }

  deleteSite() {
    const result = custom({
      title: this.translocoService.translate('sites.deleteSite'),
      messageHtml: this.translocoService.translate('sites.warningDelete'),
      buttons: [
        {
          text: this.translocoService.translate('sites.cancel'),
          onClick: e => {
            return false;
          }
        },
        {
          text: this.translocoService.translate('sites.delete'),
          elementAttr: { class: 'modal-delete-button' },
          onClick: e => {
            return true;
          }
        }
      ],
      showTitle: true
    }).show();
    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.safeForDeactivate = true;
        this.sitesFacade.deleteSite(this.siteForm.get('id').value);
      }
    });
  }
}
