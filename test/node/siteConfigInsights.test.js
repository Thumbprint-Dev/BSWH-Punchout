// Tests for the "insights" dashboards in app/js/services/siteConfigService.js.
// Run with `make test` (or `node --test test/node/`) -- Node's built-in runner, no install.
//
// The service is a plain browser script that registers itself on the global `four51.app`.
// It is loaded here as-is with a small stand-in for the angular helpers it uses, a $http that
// answers at once with the given site.json, and a fake document.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SOURCE = fs.readFileSync(
	path.join(__dirname, '../../app/js/services/siteConfigService.js'), 'utf8');

const angular = {
	isObject: (v) => v !== null && typeof v === 'object',
	isArray: Array.isArray,
	isString: (v) => typeof v === 'string',
	toJson: (v) => JSON.stringify(v),
	copy: (v) => JSON.parse(JSON.stringify(v)),
	extend: Object.assign,
	forEach: (obj, fn) => {
		if (Array.isArray(obj)) obj.forEach((v, i) => fn(v, i));
		else if (obj && typeof obj === 'object') Object.keys(obj).forEach((k) => fn(obj[k], k));
	}
};

function fakeDocument() {
	const el = () => ({ style: { setProperty() {} }, setAttribute() {}, removeAttribute() {}, appendChild() {} });
	return [{
		title: '',
		documentElement: el(),
		head: el(),
		querySelector: () => null,
		querySelectorAll: () => [],
		createElement: el,
		getElementsByTagName: () => [el()]
	}];
}

// Returns the SiteConfig service after "loading" the given site.json, plus the warnings logged.
function load(siteJson) {
	let factory;
	const four51 = { app: { factory: (name, deps) => { factory = deps[deps.length - 1]; } } };
	new Function('four51', 'angular', SOURCE)(four51, angular);
	const warnings = [];
	const $log = { warn: (m) => warnings.push(m) };
	const $http = { get: () => ({ then: (ok) => { const value = ok({ data: siteJson }); return { then: (fn) => fn(value) }; } }) };
	return { service: factory($http, $log, fakeDocument()), warnings };
}

const user = (...groups) => ({ Groups: groups.map((Name) => ({ Name })) });

test('the single-object form keeps working at plain /insights', () => {
	const { service } = load({ insights: { url: 'https://example.com/mm', group: 'MollyMaid-Insights', label: 'Insights', height: 1000 } });
	const list = service.settings.insights;
	assert.equal(list.length, 1);
	assert.deepEqual(list[0], { id: '', url: 'https://example.com/mm', groups: ['mollymaid-insights'], label: 'Insights', height: 1000 });
	assert.equal(service.dashboardPath(list[0]), 'insights');
	assert.equal(service.dashboardFor(user('MollyMaid-Insights'), ''), list[0]);
});

test('the single-object form still defaults its group to Insights', () => {
	const { service } = load({ insights: { url: 'https://example.com/mm' } });
	assert.deepEqual(service.settings.insights[0].groups, ['insights']);
	assert.equal(service.settings.insights[0].height, 800);
});

test('a blank url is a placeholder: no dashboard, no warning', () => {
	const { service, warnings } = load({ insights: [
		{ id: 'mollymaid', label: 'Molly Maid Insights', url: 'https://example.com/mm', groups: ['MollyMaid-Insights'] },
		{ id: 'rainbow', label: 'Rainbow Insights', url: '', groups: ['Rainbow-Insights'] }
	] });
	assert.deepEqual(service.settings.insights.map((d) => d.id), ['mollymaid']);
	assert.deepEqual(warnings, []);
	assert.equal(service.dashboardFor(user('Rainbow-Insights'), 'rainbow'), null);
	assert.deepEqual(service.dashboardsFor(user('Rainbow-Insights')), []);
});

test('each user sees only the dashboards their groups allow, matched ignoring case', () => {
	const { service } = load({ insights: [
		{ id: 'mollymaid', url: 'https://example.com/mm', groups: ['MollyMaid-Insights', 'Neighborly'] },
		{ id: 'rainbow', url: 'https://example.com/rr', groups: ['Rainbow-Insights', 'Neighborly'] }
	] });
	assert.deepEqual(service.dashboardsFor(user('mollymaid-insights ')).map((d) => d.id), ['mollymaid']);
	assert.deepEqual(service.dashboardsFor(user('Neighborly')).map((d) => d.id), ['mollymaid', 'rainbow']);
	assert.deepEqual(service.dashboardsFor(user('MollyMaid')), []);
	assert.deepEqual(service.dashboardsFor(null), []);
	assert.equal(service.dashboardFor(user('MollyMaid-Insights'), 'rainbow'), null);
	assert.equal(service.dashboardFor(user('Neighborly'), 'RAINBOW').id, 'rainbow');
	assert.equal(service.dashboardFor(user('Neighborly'), '').id, 'mollymaid');
	assert.equal(service.dashboardPath(service.dashboardFor(user('Neighborly'), 'rainbow')), 'insights/rainbow');
});

test('ids come from the label when missing, are made address-safe and unique', () => {
	const { service } = load({ insights: [
		{ label: 'Molly Maid Insights', url: 'https://example.com/a', groups: ['A'] },
		{ id: 'Molly Maid Insights!', url: 'https://example.com/b', groups: ['A'] },
		{ url: 'https://example.com/c', groups: ['A'] }
	] });
	assert.deepEqual(service.settings.insights.map((d) => d.id), ['molly-maid-insights', 'molly-maid-insights-2', 'insights']);
});

test('a list entry without groups, or with an unsafe link, is skipped with a warning', () => {
	const { service, warnings } = load({ insights: [
		{ id: 'nogroups', url: 'https://example.com/a' },
		{ id: 'bad', url: 'javascript:alert(1)', groups: ['A'] },
		{ id: 'ok', url: 'https://example.com/c', groups: ['A'], height: '5000px' }
	] });
	assert.deepEqual(service.settings.insights.map((d) => d.id), ['ok']);
	assert.equal(service.settings.insights[0].height, 3000);
	assert.equal(warnings.length, 2);
});

test('no insights at all, or the wrong type, gives no dashboards', () => {
	assert.deepEqual(load({}).service.settings.insights, []);
	const { service, warnings } = load({ insights: 'https://example.com' });
	assert.deepEqual(service.settings.insights, []);
	assert.equal(warnings.length, 1);
});
