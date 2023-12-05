@ignore
Feature: CopyEstimateFeature

Scenario: Copy Estimate
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project
    And the estimator created an estimate as template
	When the estimator copied an estimate
	Then Copied estimate is created with right details

	Examples:
		| regionIndustry |
		| USElec         |

