@ignore

# Ignoring this feature file because the related feature is still in development

Feature: NewFavoritesLists

Tests to create, cancel, edit the favorites list

Scenario: Create a Favorites List
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a new favorites list
  Then the new favorites list is created

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Delete all Favorites List
  Given the estimator for <regionIndustry> has logged in
  When the estimator deletes all new favorites lists
  Then all the new favorites lists are deleted

Examples:
  | regionIndustry |
  | USElec         | 
