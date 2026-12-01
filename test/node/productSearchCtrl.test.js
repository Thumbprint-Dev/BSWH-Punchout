// Tests for app/js/controllers/productSearchCtrl.js (whole-word search).
// Run with `make test` (or `node --test test/node/`) -- Node's built-in runner, no install.
//
// The controller is loaded as-is against a stub `four51.app` and run with a fake scope and a
// fake Product.search that behaves like productService.js: it returns a cache array padded
// with numeric placeholders for the pages it hasn't loaded, plus the total count.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SOURCE = fs.readFileSync(
	path.join(__dirname, '../../app/js/controllers/productSearchCtrl.js'), 'utf8');

const angular = {
	isObject: (v) => v !== null && typeof v === 'object',
	forEach: (arr, fn) => arr.forEach(fn)
};

function product(id, name, description) {
	return { InteropID: id, Name: name, Description: description || '' };
}

// Like Product.search: the API's substring match over `catalog`, one page at a time.
function fakeProduct(catalog) {
	const calls = [];
	return {
		calls,
		search(category, term, related, success, page, pageSize) {
			calls.push({ term, page, pageSize });
			const hits = catalog.filter(p =>
				(p.Name + ' ' + p.Description + ' ' + p.InteropID).toLowerCase().indexOf(String(term).toLowerCase()) > -1);
			const cache = hits.map((p, i) => i);
			const start = (page - 1) * pageSize;
			hits.slice(start, start + pageSize).forEach((p, i) => { cache[start + i] = p; });
			success(cache, hits.length);
		}
	};
}

function run(searchTerm, catalog) {
	let ctrl;
	const four51 = { app: { controller: (name, deps) => { ctrl = deps[deps.length - 1]; } } };
	new Function('four51', 'angular', SOURCE)(four51, angular);

	const watches = [];
	const $scope = { $watch: (expr, fn) => watches.push(fn) };
	const Product = fakeProduct(catalog);
	ctrl($scope, Product, { searchTerm });
	// What Angular does on the first digest: the page watch fires with (1, 1).
	const fireWatch = (n, o) => watches.forEach(fn => fn(n, o));
	fireWatch(1, 1);
	return { $scope, Product, fireWatch };
}

const CATALOG = [
	product('HAT-001', 'Baseball Hat'),
	product('P2', 'That Thing'),
	product('P3', 'Whatever Mug'),
	product('P4', 'Tote', 'A recycled cotton tote. Pairs with a hat.'),
	product('10045', 'Recycled Notebook'),
	product('P6', 'Chatter Box')
];

test('a plain word keeps only whole-word matches in Name or Description', () => {
	const { $scope } = run('hat', CATALOG);
	assert.deepEqual($scope.products.map(p => p.InteropID), ['HAT-001', 'P4']);
	assert.equal($scope.productCount, 2);
	assert.equal($scope.searchLoading, false);
});

test('"that" is not affected by the "hat" filter', () => {
	const { $scope } = run('That', CATALOG);
	assert.deepEqual($scope.products.map(p => p.InteropID), ['P2']);
});

test('a description-only match is found', () => {
	const { $scope } = run('recycled', CATALOG);
	assert.deepEqual($scope.products.map(p => p.InteropID), ['P4', '10045']);
});

test('product IDs and phrases are left to the API, one page at a time', async (t) => {
	for (const term of ['HAT-001', '10045', 'recycled cotton']) {
		await t.test(term, () => {
			const { $scope, Product } = run(term, CATALOG);
			assert.equal(Product.calls.length, 1);
			assert.equal(Product.calls[0].pageSize, 40);
			// The API's own count and results, unfiltered (each term matches one catalog item).
			assert.equal($scope.productCount, 1);
			assert.equal($scope.products.length, 1);
		});
	}
});

test('a plain word gathers matches from every result page, not just the first', () => {
	const catalog = [];
	for (let i = 0; i < 95; i++) catalog.push(product('C' + i, i % 10 === 0 ? 'Red Hat ' + i : 'Chatbot ' + i));
	const { $scope, Product } = run('hat', catalog);
	assert.deepEqual(Product.calls.map(c => c.page), [1, 2, 3]);
	assert.equal($scope.productCount, 10);
	assert.ok($scope.products.every(p => /Red Hat/.test(p.Name)));
});

test('changing page after a plain-word search needs no new request', () => {
	const catalog = [];
	for (let i = 0; i < 50; i++) catalog.push(product('H' + i, 'Hat ' + i));
	const { $scope, Product, fireWatch } = run('hat', catalog);
	const requests = Product.calls.length;
	$scope.settings.currentPage = 2;
	fireWatch(2, 1);
	assert.equal(Product.calls.length, requests);
	assert.equal($scope.productCount, 50);
});

test('a plural ending still counts as the word: hats, boxes, glasses', () => {
	const catalog = [
		product('P1', 'Trucker Hats'),
		product('P2', 'Gift Boxes'),
		product('P3', 'Pint Glasses'),
		product('P4', 'He hates it'),
		product('P5', 'Chatters')
	];
	assert.deepEqual(run('hat', catalog).$scope.products.map(p => p.InteropID), ['P1']);
	assert.deepEqual(run('box', catalog).$scope.products.map(p => p.InteropID), ['P2']);
	assert.deepEqual(run('glass', catalog).$scope.products.map(p => p.InteropID), ['P3']);
});

test('a plain word that is part of a product ID still finds it', () => {
	const catalog = [
		product('MMD-PRT-002', 'Molly Maid Notepad'),
		product('XMMD-1', 'Other Notepad')
	];
	const { $scope } = run('mmd', catalog);
	assert.deepEqual($scope.products.map(p => p.InteropID), ['MMD-PRT-002']);
});
