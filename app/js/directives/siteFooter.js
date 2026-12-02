// site.json footer: a site's own footer (logo, columns of links, a bottom row of links) above the
// copyright bar. A site without it gets nothing here. Its own directive rather than part of
// <copyright>, which is hidden for UnBrandedSite users.
four51.app.directive('mtSiteFooter', function() {
	return {
		restrict: 'E',
		templateUrl: 'partials/controls/siteFooter.html'
	};
});
