four51.app.controller('ProductSearchCtrl', ['$scope', 'Product', '$routeParams',
function($scope, Product, $routeParams) {
	$scope.settings = {
		currentPage: 1,
		pageSize: 40
	};

	$scope.searchTerm = $routeParams.searchTerm;
	$scope.search = Search;

	$scope.$watch('settings.currentPage', function(n, o) {
		if (n != o || (n == 1 && o == 1))
			Search();
	});

	// Whole-word search. The API matches search terms anywhere inside a word, so "hat" also
	// returned "that" and "whatever". For a plain single word (letters only), keep just the
	// products whose Name, Description or product ID has it as a whole word. A plain plural ending
	// still counts, so "hat" finds "Hats" and "box" finds "Boxes". The product ID is
	// checked because the API searches it too: "mmd" must still find MMD-PRT-002. Anything with
	// a digit, hyphen or space (a product ID like HAT-001 or 10045, or a phrase) is left to the
	// API as before.
	//
	// The filter needs every match, not just the page the API sent back, or whole-word matches
	// on later pages would be lost and the count would be wrong. So a plain-word search loads
	// all result pages once, filters them, and searchView.html pages through that list locally
	// (its paginate filter slices `products`); changing page then needs no new request.
	var FETCH_PAGE_SIZE = 40;  // the page size this page (and categoryCtrl) already uses with the API
	var MAX_FETCH_PAGES = 50;  // stop at 2000 raw results rather than hammer the API
	var filteredTerm = null;   // the plain word `products` currently holds every match for
	var searchID = 0;          // ignores responses from a search the shopper has since replaced

	function plainWord(term) {
		term = (term || '').toLowerCase().trim();
		return /^[a-z]+$/.test(term) ? term : null;
	}

	function matchesWholeWord(regex, product) {
		return regex.test(product.Name || '') || regex.test(product.Description || '') ||
			regex.test(product.InteropID || '');
	}

	function Search() {
		var word = plainWord($scope.searchTerm);
		if (!word) {
			filteredTerm = null;
			searchID++;
			$scope.searchLoading = true;
			Product.search(null, $scope.searchTerm, null, function(products, count) {
				$scope.products = products;
				$scope.productCount = count;
				$scope.searchLoading = false;
			}, $scope.settings.currentPage, $scope.settings.pageSize);
			return;
		}

		// Already holding every match for this word: the page change is handled by the view.
		if (word === filteredTerm) return;

		var id = ++searchID;
		// Plurals: "es" only after s, x, z, ch or sh (glasses, boxes, brushes), so "hat" can't
		// match "hates"; a plain "s" after anything else (hats, mugs).
		var plural = /(s|x|z|ch|sh)$/.test(word) ? 'es' : 's';
		var regex = new RegExp('\\b' + word + '(?:' + plural + ')?\\b', 'i');
		var matches = [];
		var received = 0;
		$scope.searchLoading = true;

		(function fetchPage(page) {
			Product.search(null, $scope.searchTerm, null, function(products, count) {
				if (id !== searchID) return;
				// Product.search hands back its shared cache, padded with placeholders for the
				// pages it hasn't loaded; only real product objects are this page's results.
				var pageCount = 0;
				angular.forEach(products || [], function(p) {
					if (!angular.isObject(p)) return;
					pageCount++;
					if (matchesWholeWord(regex, p)) matches.push(p);
				});
				received += pageCount;
				if (pageCount > 0 && received < (count || 0) && page < MAX_FETCH_PAGES) {
					fetchPage(page + 1);
					return;
				}
				filteredTerm = word;
				$scope.products = matches;
				$scope.productCount = matches.length;
				$scope.searchLoading = false;
				// A new word starts on page 1; that watch then lands on the early return above.
				$scope.settings.currentPage = 1;
			}, page, FETCH_PAGE_SIZE);
		})(1);
	}
}]);
