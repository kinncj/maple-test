/**
 * Step definitions for todo-app.feature
 * Native ESM — no transpilation required.
 *
 * All steps return 'pending' until full Playwright integration is wired.
 * The Playwright e2e specs in tests/e2e/ cover all scenarios end-to-end.
 */

import { Given, When, Then, setWorldConstructor, World } from '@cucumber/cucumber'

setWorldConstructor(World)

// ─── BACKGROUND ───────────────────────────────────────────────────────────────

Given('the TODO application is loaded in the browser', function () { return 'pending' })
Given('localStorage is empty', function () { return 'pending' })
Given('the 3-pane layout is visible with a left pane, center pane, and right pane', function () { return 'pending' })

// ─── LAYOUT ───────────────────────────────────────────────────────────────────

Given('the application has loaded', function () { return 'pending' })
Given('the application has loaded with no persisted data', function () { return 'pending' })

Then('the left pane is visible and contains a {string} section and a {string} section', function (_s1, _s2) { return 'pending' })
Then('the center pane is visible and contains a {string} list area', function (_label) { return 'pending' })
Then('the right pane is visible and contains a calendar widget', function () { return 'pending' })
Then('all three panes use a frosted-glass visual style with translucent backgrounds and blur effects', function () { return 'pending' })
Then('the center pane displays the message {string}', function (_msg) { return 'pending' })
Then('the left pane shows no user-created categories', function () { return 'pending' })
Then('the calendar right pane shows the current month with no date markers', function () { return 'pending' })

// ─── CATEGORY MANAGEMENT ──────────────────────────────────────────────────────

Given('no categories exist', function () { return 'pending' })
Given('a category named {string} already exists', function (_name) { return 'pending' })
Given('a category named {string} exists', function (_name) { return 'pending' })
Given('a category named {string} exists with {int} todos assigned', function (_name, _count) { return 'pending' })
Given('{int} todos are assigned to the {string} category', function (_count, _cat) { return 'pending' })
Given('categories {string} and {string} exist', function (_c1, _c2) { return 'pending' })
Given('category {string} exists', function (_name) { return 'pending' })

When('the user clicks {string} in the left pane', function (_label) { return 'pending' })
When('enters the name {string} in the category name input', function (_name) { return 'pending' })
When('confirms by pressing Enter', function () { return 'pending' })
When('the user attempts to create another category named {string}', function (_name) { return 'pending' })
When('the user clicks the rename action on {string}', function (_name) { return 'pending' })
When('changes the name to {string}', function (_name) { return 'pending' })
When('the user clicks the delete action on {string}', function (_name) { return 'pending' })
When('confirms the deletion in the confirmation dialog', function () { return 'pending' })
When('the user confirms the deletion', function () { return 'pending' })
When('clicks {string} in the confirmation dialog', function (_label) { return 'pending' })

Then('the category {string} appears in the category list in the left pane', function (_name) { return 'pending' })
Then('the category count shows {int} todos next to {string}', function (_count, _name) { return 'pending' })
Then('an inline error message {string} is shown', function (_msg) { return 'pending' })
Then('no duplicate category is added to the list', function () { return 'pending' })
Then('the category list shows {string} instead of {string}', function (_new, _old) { return 'pending' })
Then('all todos previously assigned to {string} now show {string} as their category', function (_old, _new) { return 'pending' })
Then('the {string} category is visible in the category list in the left pane', function (_name) { return 'pending' })
Then('it cannot be deleted or renamed', function () { return 'pending' })
Then('its count reflects the number of todos with no assigned category', function () { return 'pending' })
Then('{string} is removed from the category list', function (_name) { return 'pending' })
Then('a confirmation dialog appears stating {string}', function (_msg) { return 'pending' })
Then('the {int} previously assigned todos now show {string} as their category', function (_count, _cat) { return 'pending' })
Then('{string} remains in the category list', function (_name) { return 'pending' })

// ─── TODO CRUD ────────────────────────────────────────────────────────────────

Given('a todo {string} exists with no due date', function (_title) { return 'pending' })
Given('a todo {string} exists with status {string}', function (_title, _status) { return 'pending' })
Given('a todo {string} exists', function (_title) { return 'pending' })
Given('a todo {string} exists with category {string}, priority {string}, and due date {string}', function (_t, _c, _p, _d) { return 'pending' })

When('the user clicks {string} in the center pane', function (_label) { return 'pending' })
When('the user clicks {string}', function (_label) { return 'pending' })
When('clicks {string}', function (_label) { return 'pending' })
When('confirms the deletion', function () { return 'pending' })
When('selects the {string} status filter', function (_status) { return 'pending' })
When('the user selects the {string} status filter', function (_status) { return 'pending' })
When(/^the calendar displays (.+)$/, function (_monthYear) { return 'pending' })
When('enters the title {string}', function (_title) { return 'pending' })
When('enters the description {string}', function (_desc) { return 'pending' })
When('selects the category {string}', function (_cat) { return 'pending' })
When('sets the priority to {string}', function (_priority) { return 'pending' })
When('sets the due date to {string}', function (_date) { return 'pending' })
When('leaves the title field empty', function () { return 'pending' })
When('changes the title to {string}', function (_title) { return 'pending' })
When('the user clicks the edit action on {string}', function (_title) { return 'pending' })
When('the user clicks the complete checkbox on {string}', function (_title) { return 'pending' })

Then('the todo {string} appears in the center pane', function (_title) { return 'pending' })
Then('it shows the category {string}, priority {string}, and due date {string}', function (_c, _p, _d) { return 'pending' })
Then('it shows no category, priority {string}, and no due date', function (_priority) { return 'pending' })
Then('an inline validation error {string} is shown on the title field', function (_msg) { return 'pending' })
Then('no todo is created', function () { return 'pending' })
Then('the todo list shows {string} with priority {string}', function (_title, _priority) { return 'pending' })
Then('{string} is no longer in the list', function (_title) { return 'pending' })
Then('the todo {string} is visually marked as completed \\(strikethrough or checked state)', function (_title) { return 'pending' })
Then('its status changes to {string}', function (_status) { return 'pending' })
Then('the todo {string} status changes back to {string}', function (_title, _status) { return 'pending' })
Then('the completed visual style is removed', function () { return 'pending' })
Then('{string} is removed from the todo list', function (_title) { return 'pending' })
Then('the total todo count in the category decreases by {int}', function (_n) { return 'pending' })
Then('{string} remains in the todo list', function (_title) { return 'pending' })

// ─── FILTERING ────────────────────────────────────────────────────────────────

Given('{int} todos exist: {string} \\(active), {string} \\(completed), {string} \\(active)', function (_n, _a, _b, _c) { return 'pending' })
Given('{int} todos exist with priorities: {string} \\(high), {string} \\(medium), {string} \\(high), {string} \\(low)', function (_n, _a, _b, _c, _d) { return 'pending' })
Given('today is {string}', function (_date) { return 'pending' })
Given(/^\d+ todos exist: .+\(due .+\), .+\(due .+\), .+\(due .+\)$/, function () { return 'pending' })
Given('{int} active todos exist and no completed todos', function (_n) { return 'pending' })
Given('the user has the {string} category selected and {string} priority filter active', function (_cat, _priority) { return 'pending' })
Given('{string} is assigned to {string} and {string} is assigned to {string}', function (_t1, _c1, _t2, _c2) { return 'pending' })
Given('{string} \\(Work, active), {string} \\(Work, completed), {string} \\(Personal, active) exist', function (_a, _b, _c) { return 'pending' })

When('the user selects the {string} status filter in the left pane', function (_status) { return 'pending' })
When('the user selects the {string} priority filter in the left pane', function (_priority) { return 'pending' })
When('the user selects the {string} due-date filter in the left pane', function (_filter) { return 'pending' })
When('the user selects the {string} filter in the left pane', function (_filter) { return 'pending' })
When('the user clicks on {string} in the category list in the left pane', function (_name) { return 'pending' })
When('the user clicks {string} in the category list', function (_name) { return 'pending' })

Then('only {string} and {string} are shown in the center pane', function (_a, _b) { return 'pending' })
Then('only {string} is shown in the center pane', function (_title) { return 'pending' })
Then('{string} is not visible', function (_title) { return 'pending' })
Then('all {int} todos are shown in the center pane', function (_n) { return 'pending' })
Then('the center pane shows the message {string}', function (_msg) { return 'pending' })
Then('all todos are shown regardless of category or priority', function () { return 'pending' })
Then('no filter chip is shown as active in the left pane', function () { return 'pending' })

// ─── CALENDAR ─────────────────────────────────────────────────────────────────

Given('a todo {string} exists with due date {string}', function (_title, _date) { return 'pending' })
Given('no todos are due on {string}', function (_date) { return 'pending' })
Given('the user has clicked date {string} and the center pane is filtered to that date', function (_date) { return 'pending' })
Given('the calendar shows {string}', function (_monthYear) { return 'pending' })

When('the application loads', function () { return 'pending' })
When('the calendar displays {string}', function (_monthYear) { return 'pending' })
When('the user clicks date {string} on the calendar', function (_date) { return 'pending' })
When('the user clicks date {string} again', function (_date) { return 'pending' })
When('the user clicks the {string} arrow', function (_direction) { return 'pending' })

Then('the calendar in the right pane displays {string}', function (_monthYear) { return 'pending' })
Then(/^the calendar in the right pane displays (.+)$/, function (_monthYear) { return 'pending' })
Then(/^today's date .+ is visually highlighted$/, function () { return 'pending' })
Then('date {string} has a visual marker indicating {int} todo', function (_date, _count) { return 'pending' })
Then('dates with no todos have no marker', function () { return 'pending' })
Then('the center pane shows only {string}', function (_title) { return 'pending' })
Then('the active date {string} is visually selected on the calendar', function (_date) { return 'pending' })
Then('the date filter is removed', function () { return 'pending' })
Then('the center pane returns to showing all todos \\(respecting any other active filters)', function () { return 'pending' })
Then('the calendar shows {string}', function (_monthYear) { return 'pending' })
Then(/^the calendar shows (.+)$/, function (_monthYear) { return 'pending' })
Then('dates with todos due in {string} are marked', function (_monthYear) { return 'pending' })
Then(/^dates with todos due in (.+) are marked$/, function (_monthYear) { return 'pending' })

// ─── PERSISTENCE ──────────────────────────────────────────────────────────────

Given('the user has created a todo {string} with category {string}, priority {string}, and due date {string}', function (_t, _c, _p, _d) { return 'pending' })
Given('the user has created categories {string} and {string}', function (_c1, _c2) { return 'pending' })
Given('a todo {string} has been marked as completed', function (_title) { return 'pending' })
Given('a todo {string} was created and then deleted', function (_title) { return 'pending' })
Given('the user has the {string} category filter and {string} priority filter active', function (_cat, _priority) { return 'pending' })

When('the user reloads the page', function () { return 'pending' })

Then('the todo {string} is visible in the center pane', function (_title) { return 'pending' })
Then('it still shows category {string}, priority {string}, and due date {string}', function (_c, _p, _d) { return 'pending' })
Then('{string} and {string} are both listed in the left pane category section', function (_c1, _c2) { return 'pending' })
Then('{string} is shown with completed status in the center pane', function (_title) { return 'pending' })
Then('{string} does not appear in the center pane', function (_title) { return 'pending' })
Then('the {string} category filter and {string} priority filter are still active', function (_cat, _priority) { return 'pending' })
Then('the center pane shows only todos matching those filters', function () { return 'pending' })
