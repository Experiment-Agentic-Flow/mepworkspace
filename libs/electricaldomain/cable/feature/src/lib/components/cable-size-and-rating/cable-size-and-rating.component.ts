import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { CableEntity, CableSize, CableSizeOptions } from "../../../../../data-access/src/lib/+state/cable.models";
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { setSizeId, setSizeIsAuto } from "../../../../../data-access/src/lib/+state/cable.actions";

@Component({
	selector: 'mep-cable-size-and-rating',
  templateUrl: './cable-size-and-rating.component.html',
  styleUrls: ['./cable-size-and-rating.component.scss'],
  standalone: false
})
export class CableSizeAndRatingComponent implements OnInit {
  constructor(private cableFacade: CableFacade, private readonly store: Store<CableEntity>) {
    this.initialize();
  }

  size: CableSize | undefined;
  sizeOptions: CableSizeOptions | undefined;

  ngOnInit(): void {
    Promise.resolve().then(() => {
      if (this.showCableSizeAndRatingCombobox() && !this.isSizeIdPresentInSizeOptions()) {
        this.setSizeIdToTheFirstOptionInSizeOptions();
      }
    })
  }

  initialize(): void {
    //console.log('initialize in mep-cable-size-and-rating');

    this.cableFacade.fetchedCable$.pipe().subscribe((cable => {
      //console.log('%cIn fetchedCable$.pipe() in mep-cable-size-and-rating', 'background: black; color: LightGreen');

      if(cable !== null && cable !== undefined){
        this.size = cable.size;
      }
    }));

    this.cableFacade.fetchedSizeOptions$.pipe().subscribe(sizeOpts => {
      //console.log('%cIn fetchedSizeOptions$.pipe() in mep-cable-size-and-rating', 'background: black; color: LightGreen');
      
      this.sizeOptions = sizeOpts;
    });
  }

  showCableSizeAndRatingCombobox(): boolean {
    return this.sizeOptions !== undefined && this.sizeOptions.id !== undefined && this.sizeOptions.id.availableOptions !== undefined;
  }

  onUpdateSizeId(): void {
    console.log("Entered the \"onUpdateSizeId\" function");

    console.log("Called the \"setSizeId\" action");
    this.store.dispatch(setSizeId({ sizeId: this.size!.id }));
  }

  onUpdateSizeIsAuto(): void {
    console.log("Entered the \"onUpdateSizeIsAuto\" function");

    console.log("Called the \"setSizeIsAuto\" action");
    this.store.dispatch(setSizeIsAuto({ sizeIsAuto: this.size!.isAuto}));
  }

  isSizeIdPresentInSizeOptions(): boolean {
    return this.sizeOptions!.id.availableOptions.some(sizeOption => sizeOption.value === this.size?.id);
  }

  setSizeIdToTheFirstOptionInSizeOptions(): void {
    let firstSizeIdInSizeOptions = this.sizeOptions!.id.availableOptions[0].value;
    //console.log("sizeId: " + firstSizeIdInSizeOptions!);

    console.log("Called the \"setSizeId\" action");
    this.store.dispatch(setSizeId({ sizeId: firstSizeIdInSizeOptions! }));
  }
}