// Punchout from a buyer's procurement system (Ariba, Coupa and the like), ported from Four51's
// Punchout overrides (Four51/CustomSolutions/Punchout) by way of the BSWH site, with the fixes
// for the bugs the old live BSWH and Hertz copies had. Built into the theme for every site: it
// only does anything for a user with the PunchoutUser permission or a browser carrying the
// punchoutSession.<app> cookie, so a site without punchout behaves exactly as before.
//
// Four51 sets the punchoutSession.<app> cookie when a punchout session starts. It carries
// PunchOutPostURL (where the cart goes back to), PunchoutTemplateName, PunchoutBuyerCookie,
// PunchOutOperation ('Create' or 'Edit') and the optional landing category or product. Nothing
// about punchout lives in site.json except optional wording (site.json "punchout").
four51.app.factory('Punchout', ['$resource', '$451', '$cookieStore', 'Error', function($resource, $451, $cookieStore, Error) {
	var PERMISSION = 'PunchoutUser';
	var ENDED = 'Your punchout session has ended. Return to your purchasing system and punch out again.';

	function _then(fn, data) {
		if (angular.isFunction(fn))
			fn(data);
	}

	var _punchoutSession = $cookieStore.get('punchoutSession.' + $451.apiName) || null;

	// The PunchoutUser permission (Four51: the punchout users' group). This is what swaps
	// checkout for Submit cart. A user without it on a mixed site keeps normal checkout.
	function isUser(user) {
		var permissions = user && user.Permissions;
		return !!(permissions && permissions.indexOf && permissions.indexOf(PERMISSION) !== -1);
	}

	// Whether punchout is in play at all: the permission, or a punchout session cookie. With
	// neither, none of the punchout code paths run.
	function isActive(user) {
		return isUser(user) || !!_punchoutSession;
	}

	// The landing redirect runs once per punchout session. The key is the session's
	// PunchoutBuyerCookie: the old live BSWH copy stored a plain 'true', so a session closed
	// without submitting skipped the landing on every later punch-in.
	function landingKey(session) {
		return (session && session.PunchoutBuyerCookie) || 'landed';
	}

	// Where a new punchout session starts: the cart when the buyer is editing a cart they sent
	// earlier, else the landing category or product from the punchout template, else nowhere
	// (stay on the page the session opened on).
	function landingPath(session) {
		if (!session) return null;
		if (session.PunchOutOperation == 'Edit') return 'cart';
		if (session.PunchoutLandingCategory) return 'catalog/' + session.PunchoutLandingCategory;
		if (session.PunchoutLandingProduct) return 'product/' + session.PunchoutLandingProduct;
		return null;
	}

	// Punchout orders are finished in the procurement system, so checkout is off limits even by
	// typed URL or bookmark; the cart's Submit cart is the way out.
	function isCheckoutPath(path) {
		return /^\/?checkout(\/|$)/.test(path || '');
	}

	// The cXML/OCI fields to post back to the buyer's PunchOutPostURL.
	var _getForm = function(success, error) {
		if (!_punchoutSession) {
			_then(error, { Message: ENDED });
			return;
		}
		var url = $451.api('punchoutin/returnform/' + _punchoutSession.PunchoutTemplateName) + '?PunchoutBuyerCookie=' + _punchoutSession.PunchoutBuyerCookie;
		$resource(url).get().$promise.then(
			function(form) {
				_then(success, form);
			},
			function(ex) {
				_then(error, Error.format(ex));
			}
		);
	};

	// Marks the order as a punchout order before its return form is fetched.
	var _save = function(id, success, error) {
		$resource($451.api('order/punchout/:id'), { 'id': id }, { submitpunchout: { method: 'PUT' } }).submitpunchout().$promise.then(
			function() {
				_then(success);
			},
			function(ex) {
				_then(error, Error.format(ex));
			}
		);
	};

	return {
		getForm: _getForm,
		punchoutSession: _punchoutSession,
		save: _save,
		isUser: isUser,
		isActive: isActive,
		landingKey: landingKey,
		landingPath: landingPath,
		isCheckoutPath: isCheckoutPath,
		sessionEndedMessage: ENDED
	};
}]);
