import { CreateEstimateDataModel, EstimateMeasurementUnits, EstimateLaborUnits, EstimateContentLanguage } from "../../../page-models/estimates/create-estimate.page";

export const estimateUK: CreateEstimateDataModel = {
    bidDateTime: new Date().toLocaleDateString(),
}

export const estimateUS: CreateEstimateDataModel = {
    bidDateTime: new Date().toLocaleDateString(),
    laborUnits: EstimateLaborUnits.TrimbleLabor,
    measurementUnits: EstimateMeasurementUnits.USCustomaryUnit,
}

export const estimateSwissFrench: CreateEstimateDataModel = {
    contentLanguage: EstimateContentLanguage.French,
    bidDateTime: new Date().toLocaleDateString(),
}

export const estimateSwissGerman: CreateEstimateDataModel = {
    contentLanguage: EstimateContentLanguage.German,
    bidDateTime: new Date().toLocaleDateString(),
}