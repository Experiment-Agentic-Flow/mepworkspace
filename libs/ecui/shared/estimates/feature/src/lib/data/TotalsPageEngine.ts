import { EventEmitter } from "@angular/core";
import { ConditionUtils } from  "@hcworkspace/ecui/utils-common";
import { Subject } from "rxjs";
import { EstimateItem } from "./EstimateItem";
import { TotalsPageItem, TotalsPageItemType } from "./totalspageitem";

class MarkupExtra {
    public indexOfBasis: number; //the index of the markup this markup is calculated from, aka the "applied to" markup
}
// TODO: Improve it for better UT support
// 1. Make some functions public for testing them individually
// 2. Reduce the use of setTimeout
export class TotalsPageEngine {
    //inputs
    public items: EstimateItem[];
    public markups: TotalsPageItem[];
    public costTypeCodes: string[];
    public maxRecalcs = 15; //the maximum times to iterate the totals page calculation
    public recalcDiff = 0.01; //stop iterating if we are within this much difference from the last iteration

    //ouputs:
    //the results:
    //Markup amounts and basis: by markup, item, cost.
    //The last array has two elements:
    //  [0] is the calculated markup amount or subtotal
    //  [1] is the sum of the markup amount and its basis, which is the basis for any markup applied to this markup.
    public gross: number[][][][]; //gross costs for items: gross[ixmarkup][ixitem][ixcost][0 or 1]
    public rows: number[][]; //aggregated to totals page rows: [ixmarkup][ixcost]
    public progress: number;
    //public done = new EventEmitter<TotalsPageEngine>();
    public doneSubject = new Subject<TotalsPageEngine>();
    public done$ = this.doneSubject.asObservable();
    //private
    private markupsExtra: MarkupExtra[];
    private running = false;
    private indexOfItem = 0;
    private indexOfMarkup = 0;
    private needsRecalc = false;
    private recalcs = 0;
    private grossTotal = 0; //previous grand total for checking if another recalc is necessary
    private indexOfPreviousSubtotal = -1;
    //Lump Sum markups are a two phase operation:
    //First (lumpSumPhase = 1) we sum the total of all costs for of all items included by the lump sum markup's criteria.
    //Second (lumpSumPhase = 2) we do a weighted distribution of the lump sum based on the total we got from phase 1.
    private lumpSumBasisTotal = 0;
    private lumpSumPhase = 0;

    private init() {
        this.running = false;
        this.indexOfItem = 0;
        this.indexOfMarkup = 0;
        this.recalcs = 0;
        this.needsRecalc = false;
        this.grossTotal = 0;
        this.indexOfPreviousSubtotal = -1;
        this.lumpSumPhase = 0;
        this.progress = 0;
        this.gross = [];
    }

    private resetForRecalc() {
        this.indexOfItem = 0;
        this.indexOfMarkup = 0;
        this.lumpSumPhase = 0;
        this.indexOfPreviousSubtotal = -1;
        this.progress = 0;
    }

    private loop() {
        setTimeout(() => {
            this.calculate();
        }, 1);
    }

    get isCalculating(): boolean {
        return this.running;
    }

    private getIndexOfPreviousSubtotal(indexOfMarkup: number) : number {
        if (indexOfMarkup === 0)
            return -1;

        while (indexOfMarkup >= 0) {
            --indexOfMarkup;
            if (indexOfMarkup < 0)
                break;

            const markup = this.markups[indexOfMarkup];
            if ((markup.isSubtotal && markup.compoundingSubtotal) || markup.isNetCosts)
                break;
        }

        return indexOfMarkup;
    }

    private createMarkupsExtra() {
        this.markupsExtra = [];

        if (!this.markups || !this.markups.length)
            return;

        let ixMarkup = 0;
        for (ixMarkup = 0; ixMarkup < this.markups.length; ixMarkup++) {
            const markup = this.markups[ixMarkup];
            const markupPlus = new MarkupExtra();
            markupPlus.indexOfBasis = -1;
            this.markupsExtra.push(markupPlus);

            if (markup.applyToMarkupsAndTotals && markup.applyToMarkupsAndTotals.length === 1 && markup.applyToMarkupsAndTotals[0]) {
                const indexOfBasisMarkup = this.markups.findIndex(m => m.id === markup.applyToMarkupsAndTotals[0]);
                if (indexOfBasisMarkup >= 0) {
                    markupPlus.indexOfBasis = indexOfBasisMarkup;
                    if (indexOfBasisMarkup > ixMarkup)
                        this.needsRecalc = true;
                }
                else {
                    //bad data: markup.applyToMarkupsAndTotals is an invalid markup id.
                }
            }
            else {
                markupPlus.indexOfBasis = this.getIndexOfPreviousSubtotal(ixMarkup);
            }
        }
    }

    private getBasisOfMarkup(indexOfMarkup: number, item: EstimateItem, costtype: string, indexOfCostType) {
        if (!item || !item.costItemsByCode)
            return 0;

        let basis = 0;
        const cost = item.costItemsByCode[costtype];

        const indexOfBasis = this.markupsExtra[indexOfMarkup].indexOfBasis;
        if (indexOfBasis < 0) {
            //the basis is net cost
            if (cost)
                basis = cost.totalAdjusted;
        }
        else {
            //the basis was set by the user to be another markup or subtotal
            if (this.gross[indexOfBasis] &&
                this.gross[indexOfBasis][this.indexOfItem] &&
                this.gross[indexOfBasis][this.indexOfItem][indexOfCostType])
            {
                if (this.markups[indexOfBasis].isSubtotal){
                    basis = this.gross[indexOfBasis][this.indexOfItem][indexOfCostType][0];
                }
                else {
                    basis = this.gross[indexOfBasis][this.indexOfItem][indexOfCostType][1];
                }
            }
        }

        //force zero
        if (!basis)
            basis = 0;

        return basis;
    }

    private markupAppliesToCostType(markup: TotalsPageItem, costTypeCode: string) {
        return ! markup.restrictToCostTypes ||
               ! markup.restrictToCostTypes.length ||
               markup.restrictToCostTypes.find(ct => ct === costTypeCode);
    }

    private itemHasCostType(item: EstimateItem, costTypeCode: string) {
        const costitem = item && item.costItemsByCode ? item.costItemsByCode[costTypeCode] : null;
        return costitem ? costitem.unitCostAdjusted !== 0 : false;
    }

    private itemHasCostTypeWithHours(estimateItem: EstimateItem, costTypeCode: string) {
      if (estimateItem?.costItemsByCode) {
        const costItem = estimateItem.costItemsByCode[costTypeCode];
        
        if (costItem?.costType) {
          return costItem.quantityAdjusted && costItem.costType.hasHours;
        }
      }
      
      return false;
    }    

    private calculate() {
      
        if (!this.running) {
            return;
        }

        //console.log("TPCALC - calculate");

        let doThisManyItems = this.items.length; // 5000;
        do {

            //calculate the current markup or subtotal for the current item
            const item = this.items[this.indexOfItem];
            const markup = this.markups[this.indexOfMarkup];
            if (!this.gross[this.indexOfMarkup])
                this.gross[this.indexOfMarkup] = [];

            this.gross[this.indexOfMarkup][this.indexOfItem] = [];


            //skip deleted items or undefined item
            let skipItem = ! item || item.isDeleted;

            //skip inactive items
            if (!skipItem)
                skipItem = ! item.isActive;

            //skip assembly headers that have assembly members
            if (!skipItem)
                skipItem = item.childItems && item.childItems?.length !== 0;

            //skip assembly footers
            if (!skipItem)
                skipItem = item.isAssemblyFooter;

            //taxable
            if (!skipItem) {
                skipItem = markup.applyToOnlyTaxableItems && !item.isTaxable;
            }

            //check the current item against the current markup's conditions.
            if (!skipItem && markup.conditions && markup.conditions.length) {
                skipItem = ! ConditionUtils.recordMatchesConditions(item, markup.conditions);
            }

            if (skipItem) {
                //enter zero but carry the basis forward
                let indexOfCostType = 0;
                this.costTypeCodes.forEach(costtype => {
                    this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType] = [];

                    this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][0] = 0;

                    const basis = this.getBasisOfMarkup(this.indexOfMarkup, item, costtype, indexOfCostType);
                    this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][1] = basis;

                    ++indexOfCostType;
                });
            } else {
                //console.log("TPCALC -  markup:" + this.indexOfMarkup + "  item:" + this.indexOfItem);
                if (markup.isPercentMarkup) {
                    const percent = markup.value;
                    const factor = percent / 100;
                    let indexOfCostType = 0;
                    this.costTypeCodes.forEach(costtype => {
                        const basis = this.getBasisOfMarkup(this.indexOfMarkup, item, costtype, indexOfCostType);
                        this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType] = [];
                        if (this.markupAppliesToCostType(markup, costtype) && this.itemHasCostType(item, costtype)) {
                            const amount = basis * factor;
                            this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][0] = amount;
                            this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][1] = amount + basis;
                        }
                        else {
                            this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][0] = 0;
                            this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][1] = basis;
                        }
                        ++indexOfCostType;
                    });
                }
                else if (markup.isPerHourMarkup) {
                    const perhour = markup.value;
                    let indexOfCostType = 0;
                    this.costTypeCodes.forEach(costtype => {
                        const basis = this.getBasisOfMarkup(this.indexOfMarkup, item, costtype, indexOfCostType);
                        this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType] = [];
                        if (this.markupAppliesToCostType(markup, costtype) && this.itemHasCostTypeWithHours(item, costtype)) {
                            const costitem = item.costItemsByCode ? item.costItemsByCode[costtype] : null;
                            const hours = costitem ? costitem.quantityAdjusted : 0;
                            //const unit = costitem ? costitem.unit : "";
                            //TODO: convert quantityAdjusted if the unit is not hours

                            const amount =  hours * perhour;
                            this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][0] = amount;
                            this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][1] = amount + basis;
                        }
                        else {
                            this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][0] = 0;
                            this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][1] = basis;
                        }
                        ++indexOfCostType;
                    });
                }
                else if (markup.isMarginPercentMarkup) {
                    const percent = markup.value;
                    const factor = (1 - (percent / 100));
                    let indexOfCostType = 0;
                    this.costTypeCodes.forEach(costtype => {
                        const basis = this.getBasisOfMarkup(this.indexOfMarkup, item, costtype, indexOfCostType);
                        this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType] = [];
                        if (this.markupAppliesToCostType(markup, costtype) && this.itemHasCostType(item, costtype)) {
                            const amount = basis / factor - basis;;
                            this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][0] = amount;
                            this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][1] = amount + basis;
                        }
                        else {
                            this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][0] = 0;
                            this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][1] = basis;
                        }
                        ++indexOfCostType;
                    });
                }
                else if (markup.isLumpSumMarkup) {
                    if (this.lumpSumPhase === 1) {
                        //get total of all costs of all items for this markup
                        let indexOfCostType = 0;
                        this.costTypeCodes.forEach(costtype => {
                            if (this.markupAppliesToCostType(markup, costtype) && this.itemHasCostType(item, costtype)) {
                                const basis = this.getBasisOfMarkup(this.indexOfMarkup, item, costtype, indexOfCostType);
                                this.lumpSumBasisTotal += basis;
                            }
                            ++indexOfCostType;
                        });
                    }
                    else if (this.lumpSumPhase === 2) {
                        //weighted distribution of the lump sum amount
                        const lump = markup.value;
                        let indexOfCostType = 0;
                        this.costTypeCodes.forEach(costtype => {
                            const basis = this.getBasisOfMarkup(this.indexOfMarkup, item, costtype, indexOfCostType);
                            this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType] = [];
                            if (this.markupAppliesToCostType(markup, costtype) && this.itemHasCostType(item, costtype)) {
                                const amount = lump * basis / this.lumpSumBasisTotal;
                                this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][0] = amount;
                                this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][1] = basis;
                            }
                            else {
                                this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][0] = 0;
                                this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][1] = basis;
                            }
                            ++indexOfCostType;
                        });
                    }
                }
                else if (markup.isSubtotal) {
                    // Note: Compounding subtotals are calculated the same as simple (non-compounding).
                    // The difference is that a simple subtotal is not the basis of markups that follow it, unless the markup
                    // explicitly points to the simple subtotal as its basis via its markup.applyToMarkupsAndTotals.
                    let indexOfCostType = 0;
                    this.costTypeCodes.forEach(costtype => {
                        //get the previous subtotal into this subtotal
                        let subtotal = 0;
                        if (this.indexOfPreviousSubtotal < 0) {
                            const cost = item.costItemsByCode ? item.costItemsByCode[costtype] : null;
                            if (cost)
                                subtotal = cost.totalAdjusted;
                        }
                        else {
                            subtotal = this.gross[this.indexOfPreviousSubtotal][this.indexOfItem][indexOfCostType][0];
                            if (!subtotal) {
                                //ensure a number
                                subtotal = 0;
                            }
                        }

                        this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType] = [];
                        this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][0] = subtotal;

                        //then add the markup amounts
                        for (let ix = this.indexOfPreviousSubtotal + 1; ix < this.indexOfMarkup; ++ix) {
                            //skip non-compounding subtotals that could be between indexOfPreviousSubtotal and indexOfMarkup
                            if (this.markups[ix].isSubtotal)
                                continue;

                            if (!this.gross[ix][this.indexOfItem][indexOfCostType])
                                this.gross[ix][this.indexOfItem][indexOfCostType] = [];

                            const amount = this.gross[ix][this.indexOfItem][indexOfCostType][0];
                            if (amount)
                                this.gross[this.indexOfMarkup][this.indexOfItem][indexOfCostType][0] += amount;
                        }

                        ++indexOfCostType;
                    });
                }
            }

            --doThisManyItems;

            //increment
            ++this.indexOfItem;
            
          } while (this.indexOfItem < this.items.length && doThisManyItems > 0);

          if (this.indexOfItem >= this.items.length) {
              this.indexOfItem = 0;

              if ((this.markups[this.indexOfMarkup].isSubtotal && this.markups[this.indexOfMarkup].compoundingSubtotal) || this.markups[this.indexOfMarkup].isNetCosts) {
                  this.indexOfPreviousSubtotal = this.indexOfMarkup;
              }

              if (this.markups[this.indexOfMarkup].isLumpSumMarkup && this.lumpSumPhase === 1) {
                  this.lumpSumPhase = 2;
              }
              else {
                  ++this.indexOfMarkup;
                  if (this.indexOfMarkup >= this.markups.length) {
                      let done = true;

                      if (this.needsRecalc && this.recalcs + 1 < this.maxRecalcs) {
                          //calculate gross total and compare to previous this.grossTotal to see if we need to recalc
                          const total = this.getGrossTotal();

                          if (Math.abs(total - this.grossTotal) < this.recalcDiff) {
                              //if less than a penny, we are done
                          }
                          else {
                              done = false;
                              ++this.recalcs;
                              this.resetForRecalc();
                          }

                          this.grossTotal = total;
                      }

                      if (done) {
                          this.calculationComplete();
                      }
                  }
                  else {
                      if (this.markups[this.indexOfMarkup].isLumpSumMarkup) {
                          this.lumpSumBasisTotal = 0;
                          this.lumpSumPhase = 1;
                      }
                      else {
                          this.lumpSumPhase = 0;
                      }

                      this.gross[this.indexOfMarkup] = [];
                  }
              }
          }

          //progress as a percent
          this.progress = Math.floor((this.indexOfMarkup * this.items.length + this.indexOfItem) / (this.markups.length * this.items.length) * 100);


        //loop
        if (this.running) {
            this.loop();
        }
    }

    private initRows() {
        this.rows = [];
        for (let ixm = 0; ixm < this.markups.length; ixm++) {
            this.rows.push([]);
            for (let ixc = 0; ixc < this.costTypeCodes.length + 1; ixc++) { // +1 is to hold the total of all costtypes for each row
                this.rows[ixm].push(0);
            }
        }
    }

    private clearTotalsPageItemTotals() {
        this.markups.forEach(tpi => tpi.clearCalculatedTotals(this.costTypeCodes));
    }

    private setTotalsPageItemTotalsInProgress() {
        this.markups.forEach(tpi => tpi.clearCalculatedTotals(this.costTypeCodes, true));
    }

    //This allocates the gross costs to the items
    //and also aggregates them in the markup rows.
    private allocateGrossCosts() {
        this.initRows(); //aggregate for totals page rows
        this.clearTotalsPageItemTotals();
        const ixTotalCost = this.costTypeCodes.length;

        //console.log("TPCALC -  aggregate");

        let ixItem = 0;
        this.items.forEach(item => {
            item.grossTotal = 0;
            item.grossUnitCost = 0;
          
            let ixCostTypeCode = 0;
            this.costTypeCodes.forEach(costtypecode => {
                const cost = item.costItemsByCode ? item.costItemsByCode[costtypecode] : null;
                if (cost) {
                    //start with its adjusted total
                    cost.grossTotal = cost.totalAdjusted;
                    cost.grossUnitCost = cost.unitCostAdjusted;

                    //add the markup amounts
                    let ixMarkup = 0;
                    this.markups.forEach(markup => {
                        if (markup.isMarkup || markup.isSubtotal) {
                            const value = this.gross[ixMarkup][ixItem][ixCostTypeCode][0];

                            //add each item cost's markup amount to its adjusted total
                            if (markup.type === TotalsPageItemType.Markup && markup.allocatable) {
                                cost.grossTotal += value;
                                //cost.grossUnitCost = item.takeoffQuantityAdjusted ? (cost.grossTotal / item.takeoffQuantityAdjusted) : 0;
                                if (cost.grossTotal && item.takeoffQuantityAdjusted) {
                                    cost.grossUnitCost = cost.grossTotal / item.takeoffQuantityAdjusted;
                                }
                            }

                            //sum per cost type into the markup row cost type columns
                            this.rows[ixMarkup][ixCostTypeCode] += value;
                            //sum total into the last column of the markup row
                            this.rows[ixMarkup][ixTotalCost] += value;

                            const costTypeCode = this.costTypeCodes[ixCostTypeCode];
                            markup.calculatedTotals.total += value;
                            markup.calculatedTotalsByCostTypeCode[costTypeCode].total += value;
                        }

                        ++ixMarkup;
                    });

                    item.grossTotal += cost.grossTotal;
                }

                ++ixCostTypeCode;
            });

            if (item.grossTotal && item.takeoffQuantityAdjusted)
                item.grossUnitCost = item.grossTotal / item.takeoffQuantityAdjusted;

            ++ixItem;
        });
    }

    private getGrossTotal(): number {
        let grossTotal = 0;
        const ixMarkup = this.markups.length - 1; //here we assume the last markup is a subtotal - the grand total row

        let ixItem = 0;
        this.items.forEach(item => {
            let ixCostTypeCode = 0;
            this.costTypeCodes.forEach(costtypecode => {
                const cost = item.costItemsByCode ? item.costItemsByCode[costtypecode] : null;
                if (cost) {
                    grossTotal += this.gross[ixMarkup][ixItem][ixCostTypeCode][0];
                }

                ++ixCostTypeCode;
            });

            ++ixItem;
        });

        return grossTotal;
    }

    //Give your instance of TotalsPageEngine the items, markups (sorted by order), and a list of costtype codes,
    //then call start()
    public start() {
        this.init();

        if (this.items && this.items.length &&
            this.markups && this.markups.length &&
            this.costTypeCodes && this.costTypeCodes.length)
        {
            this.setTotalsPageItemTotalsInProgress();
            this.createMarkupsExtra();
            this.running = true;
            this.loop();
        } else {
            // this catches the case where the user has deleted all the items and we need to do some 
            // minimal housework and send the "done" notification
            this.calculationComplete();
        }
    }

    private calculationComplete() {
        this.running = false;
        this.allocateGrossCosts();

        //notify we are done
        this.doneSubject.next(this);
    }

    public stop() {
        this.init();
    }
}

