// A swipeable row with arrow buttons (site.json home.sections product rows,
// partials/home/productRow.html). The row itself is a horizontally scrolling list, so touch,
// trackpad and keyboard (Tab through the cards) all work without the arrows; on touch screens
// custom.css hides them. Each arrow scrolls by one card and is disabled at that end. Several rows
// can share a page: every one handles its own buttons, nothing goes on the scope.
four51.app.directive('mtScrollRow', ['$timeout', '$window', function($timeout, $window) {
	return {
		restrict: 'A',
		link: function(scope, element) {
			var root = element[0];

			function track() { return root.querySelector('.mt-hs-track'); }
			function button(which) { return root.querySelector('[data-scroll="' + which + '"]'); }

			function step() {
				var t = track();
				var card = t && t.querySelector('.mt-hs-card');
				if (!card) return 0;
				var gap = parseFloat(($window.getComputedStyle(t).columnGap || '0')) || 0;
				return card.getBoundingClientRect().width + gap;
			}

			function update() {
				var t = track();
				if (!t) return;
				var scrollable = t.scrollWidth > t.clientWidth + 1;
				root.classList.toggle('mt-hs-scroller--static', !scrollable);
				var prev = button('prev'), next = button('next');
				if (prev) prev.disabled = !scrollable || t.scrollLeft <= 1;
				if (next) next.disabled = !scrollable || t.scrollLeft + t.clientWidth >= t.scrollWidth - 1;
			}

			function onClick(event) {
				var target = event.target.closest ? event.target.closest('[data-scroll]') : null;
				if (!target || !root.contains(target)) return;
				var t = track();
				if (!t) return;
				var dir = target.getAttribute('data-scroll') === 'prev' ? -1 : 1;
				var reduce = $window.matchMedia && $window.matchMedia('(prefers-reduced-motion: reduce)').matches;
				if (t.scrollBy) t.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' });
				else t.scrollLeft += dir * step();
			}

			root.addEventListener('click', onClick);
			var t0 = track();
			if (t0) t0.addEventListener('scroll', update, { passive: true });
			$window.addEventListener('resize', update);
			// Cards arrive after the products load.
			var stop = scope.$watch(function() { var t = track(); return t ? t.children.length : 0; }, function() { $timeout(update, 0, false); });

			scope.$on('$destroy', function() {
				stop();
				root.removeEventListener('click', onClick);
				var t = track();
				if (t) t.removeEventListener('scroll', update);
				$window.removeEventListener('resize', update);
			});
		}
	};
}]);
