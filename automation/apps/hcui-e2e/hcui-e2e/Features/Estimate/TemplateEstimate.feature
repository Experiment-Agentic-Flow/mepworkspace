@ignore
Feature: CopyEstimateFeature

Scenario: Copy Estimate
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and template estimate
    And the estimator navigates to estimates page
	When the estimator copied an estimate
	Then Copied estimate is created with right details

	Examples:
		| regionIndustry |
		| USElec         |

