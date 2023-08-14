import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { CableEntity, CableSize, CableSizeOptions, CableSizeSelectionOption } from "../../../../../data-access/src/lib/+state/cable.models";
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { setSize } from "../../../../../data-access/src/lib/+state/cable.actions";

@Component({
  selector: 'mep-cable-size-and-rating',
  templateUrl: './cable-size-and-rating.component.html',
  styleUrls: ['./cable-size-and-rating.component.scss'],
})
export class CableSizeAndRatingComponent implements OnInit {
  constructor(private cableFacade: CableFacade, private readonly store: Store<CableEntity>) {
    this.initialize();
  }

  size: CableSize | undefined;
  sizeOptions: CableSizeOptions | undefined;

  ngOnInit(): void {
    //TODO
    //TODO check this logic
    //TODO
    Promise.resolve().then(() => {
      if (this.showCableSizeAndRatingForm() &&
        !this.isSizePresentInSizeOptions()) {
        this.setSizeToTheFirstOptionInSizeOptions();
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

  showCableSizeAndRatingForm(): boolean {
    return this.size !== undefined && 
      this.sizeOptions !== undefined && this.sizeOptions.id !== undefined && this.sizeOptions.id.availableOptions !== undefined;
  }

  onUpdateSize(): void {
    console.log("Entered the \"onUpdateSize\" function");

    console.log("Called the \"setSize\" action");
    this.store.dispatch(setSize({ size: this.size! }));

    //TODO
    //TODO create reducers and effects
    //TODO
  }

  //TODO
  //TODO check this logic
  //TODO
  isSizePresentInSizeOptions(): boolean {
    return this.sizeOptions!.id.availableOptions.some(sizeOption => sizeOption.value === this.size?.id);
  }

  setSizeToTheFirstOptionInSizeOptions(): void {
    let firstOptionInSizeOptions = this.sizeOptions!.id.availableOptions[0].value;

    // console.log("id: " + firstOptionInSizeOptions!);
    // console.log("isAuto: " + this.size?.isAuto!);
    let size = {} as CableSize;
    size = {
      id: firstOptionInSizeOptions!,
      isAuto: this.size?.isAuto!
    }

    console.log("Called the \"setSize\" action");
    this.store.dispatch(setSize({ size: size }));
  }
}