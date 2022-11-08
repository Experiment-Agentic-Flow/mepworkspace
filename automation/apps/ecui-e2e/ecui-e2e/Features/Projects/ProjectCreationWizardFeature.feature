Feature: ProjectCreationWizardFeature

A short summary of the feature
Background:
  Given project creation wizard is displayed


@Smoke
Scenario: Create new project
  Given entered the project name as "Test Project" for new project
  And click the next button
  And click create button 
  Then project is created

@Smoke
Scenario: Create project with all the valid field values
  Given the admin gives the project a "unique" name
  And an project image "TestData/Images/apple.jpg" was uploaded
  * user enters a project code as "code"
  * select project type from the dropdown
  * select project license from the dropdown
  When the admin clicks the next button
  * the admin enters location as "Chennai"
  * entered the architect name as "Architect"
  * entered the client name as "Client"
  * entered the client address as "Address"
  * entered the project size as 2
  * selected a unit "acre"
  When the admin clicks the create button 
  Then project should be created with all the field values
