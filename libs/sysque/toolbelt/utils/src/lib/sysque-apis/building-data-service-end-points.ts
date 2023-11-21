export class BuildingDataServiceEndpoints {
 

    /**
     *
     * @returns Endpoint to query FittingData.
     */
    static PostFittingDataByQueryUrl = (): string => {
      return `FittingData/Query`;
    };
  

}