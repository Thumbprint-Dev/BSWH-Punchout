// The Insights page (partials/insightsView.html): the analytics dashboard named in
// site.json "insights", in a frame. routing.js's insightsAccess gate has already checked
// the url is set and the user is in the group before this runs.
four51.app.controller('InsightsCtrl', ['$scope', '$sce', 'SiteConfig', function($scope, $sce, SiteConfig) {
	var insights = SiteConfig.settings.insights;
	var url = (insights.url || '').trim();

	// Angular only lets a frame load a URL marked as trusted. Only https:// is trusted, so
	// a typo or a javascript: value in site.json shows the message below instead.
	$scope.dashboardUrl = /^https:\/\//i.test(url) ? $sce.trustAsResourceUrl(url) : null;
	$scope.dashboardHeight = Math.min(Math.max(insights.height || 800, 300), 3000) + 'px';
}]);
