// An Insights page (partials/insightsView.html): one site.json "insights" dashboard in a
// frame. routing.js's insightsAccess gate has already found the dashboard for this address
// and checked the user is in one of its groups; it arrives here as `dashboard`.
four51.app.controller('InsightsCtrl', ['$scope', '$sce', 'dashboard', function($scope, $sce, dashboard) {
	$scope.dashboard = dashboard;

	// Angular only lets a frame load a URL marked as trusted. Only https:// is trusted, so
	// a typo in site.json shows the message below instead.
	$scope.dashboardUrl = /^https:\/\//i.test(dashboard.url) ? $sce.trustAsResourceUrl(dashboard.url) : null;
	$scope.dashboardHeight = dashboard.height + 'px';
}]);
