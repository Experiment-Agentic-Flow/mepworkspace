# Estimate Calculations Tests

This folder contains the integration-style calculation test and helpers used by `estimate-calculations.spec.ts`.

## Goal

Add a new scenario test that:

1. Loads fixture input data (backend data) into `EstimateComponent` from an existing JSON
2. Applies one or more user changes
3. Compares calculated output to an expected JSON snapshot

## How to easily add a new test scenario

1. You can reuse an existing (real-life) estimate and uncomment the code from EstimateComponent.loadEstimateData, which is using exportEstimateLoadDataToFile()
2. An output json will be downloaded in the browser when the estimate is loaded. This can be saved in the scenarios folder as a new estimate.
3. Copy an existing test and load the new estimate data.
4. Make the desired changes to the estimate.
5. Use exportEstimateOutputToTestReportsFile() to generate the expected json file and copy it to the scenarios folder. This method will output the json in the
   test-reports/estimate-output folder. This method can be used at different steps in the test to check how the estimate changes its values.
6. Check that the expected json actually has the expected values.
7. For a faster check, you can use WinMerge or other diff tool to check what are the complete differences between the expected json and the actual output.
