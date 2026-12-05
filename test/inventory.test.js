'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

function product(stock, reserved) {
  return { id: 1, sku: 'SKU-1', name: 'Test product', hsn: '', price: 10, stock: stock, reserved: reserved };
}

test('CURRENT BEHAVIOUR: check accepts buying the last sellable unit', function () {
  var products = [product(1, 0)];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: check rejects quantities above sellable stock', function () {
  var products = [product(1, 0)];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Test product is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: check accepts a zero quantity when stock is available', function () {
  assert.deepEqual(inventory.check([product(1, 0)], [{ id: 1, qty: 0 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: check rejects quantities exceeding stock after reservations', function () {
  assert.deepEqual(inventory.check([product(4, 3)], [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Test product is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: cancelling pending routed line items restores stock', function () {
  var item = { id: 1, sku: 'SKU-1', name: 'Test product', hsn: '', price: 10, qty: 2 };
  var db = {
    products: [product(5, 0)],
    orders: [{ id: 1001, status: 'pending', paymentMode: 'cash', items: [item], total: 20 }]
  };
  var before = { stock: db.products[0].stock, reserved: db.products[0].reserved };
  inventory.reserve(db.products, db.orders[0].items);
  var afterReserve = { stock: db.products[0].stock, reserved: db.products[0].reserved };
  var result = orders.cancel(db, 1001, 'test cancellation');
  var afterCancel = { stock: db.products[0].stock, reserved: db.products[0].reserved };

  assert.equal(result.ok, true);
  assert.deepEqual({ before: before, afterReserve: afterReserve, afterCancel: afterCancel }, {
    before: { stock: 5, reserved: 0 },
    afterReserve: { stock: 3, reserved: 0 },
    afterCancel: { stock: 5, reserved: 0 }
  });
});

test('buying exactly the remaining sellable quantity succeeds, but exceeding it fails', function () {
  var products = [product(4, 3)];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.equal(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
});

test('cancelling a pending order restores its stock exactly once', function () {
  var item = { id: 1, sku: 'SKU-1', name: 'Test product', hsn: '', price: 10, qty: 2 };
  var db = {
    products: [product(5, 0)],
    orders: [{ id: 1001, status: 'pending', paymentMode: 'cash', items: [item], total: 20 }]
  };
  inventory.reserve(db.products, db.orders[0].items);
  assert.equal(db.products[0].stock, 3);
  assert.equal(orders.cancel(db, 1001, 'test cancellation').ok, true);
  assert.equal(db.products[0].stock, 5);
  assert.equal(orders.cancel(db, 1001, 'duplicate cancellation').ok, false);
  assert.equal(db.products[0].stock, 5);
});

test('DRY-001 and SPC-001 allow buying exactly their remaining sellable unit', function () {
  var products = [
    { id: 6, sku: 'DRY-001', name: 'A2 Gir Cow Ghee 500ml', stock: 1, reserved: 0 },
    { id: 11, sku: 'SPC-001', name: 'Byadgi Kashmiri Chilli Powder 500g', stock: 4, reserved: 3 }
  ];

  assert.equal(inventory.getSellableStock(products[0]), 1);
  assert.equal(inventory.getSellableStock(products[1]), 1);
  assert.deepEqual(inventory.check(products, [{ id: 6, qty: 1 }, { id: 11, qty: 1 }]), { ok: true });
  assert.equal(inventory.check(products, [{ id: 6, qty: 2 }]).ok, false);
  assert.equal(inventory.check(products, [{ id: 11, qty: 2 }]).ok, false);
});

test('pending order #1007 restores each routed line item to stock when cancelled', function () {
  var itemGhee = { id: 6, sku: 'DRY-001', name: 'A2 Gir Cow Ghee 500ml', hsn: '0405', price: 450, qty: 2 };
  var itemOil = { id: 4, sku: 'OIL-001', name: 'Cold-Pressed Sunflower Oil 1L', hsn: '1512', price: 190, qty: 2 };
  var db = {
    products: [
      { id: 6, sku: 'DRY-001', name: 'A2 Gir Cow Ghee 500ml', stock: 3, reserved: 0 },
      { id: 4, sku: 'OIL-001', name: 'Cold-Pressed Sunflower Oil 1L', stock: 8, reserved: 4 }
    ],
    orders: [{ id: 1007, status: 'pending', paymentMode: 'cash', items: [itemGhee, itemOil], total: 1280 }]
  };

  inventory.reserve(db.products, db.orders[0].items);
  assert.deepEqual(db.products.map(function (p) { return { stock: p.stock, reserved: p.reserved }; }), [
    { stock: 1, reserved: 0 },
    { stock: 6, reserved: 4 }
  ]);
  assert.equal(orders.cancel(db, 1007, 'test cancellation').ok, true);
  assert.deepEqual(db.products.map(function (p) { return { stock: p.stock, reserved: p.reserved }; }), [
    { stock: 3, reserved: 0 },
    { stock: 8, reserved: 4 }
  ]);
  assert.equal(orders.cancel(db, 1007, 'duplicate cancellation').ok, false);
  assert.equal(db.products[0].stock, 3);
  assert.equal(db.products[1].stock, 8);
});
