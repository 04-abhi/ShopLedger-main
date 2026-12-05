'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');

var dateOrders = [
  { id: 1004, date: '30/01/2022', customer: 'A' },
  { id: 1001, date: '28/12/2021', customer: 'B' },
  { id: 1008, date: '15/03/2022', customer: 'C' }
];

test('CURRENT BEHAVIOUR: order list returns slash dates newest first', function () {
  assert.deepEqual(orders.list({ orders: dateOrders }, {}).map(function (order) { return order.id; }), [1008, 1004, 1001]);
});

test('CURRENT BEHAVIOUR: date range matches slash dates against ISO picker dates', function () {
  assert.deepEqual(orders.list({ orders: dateOrders }, { from: '2022-02-01', to: '2022-03-31' }).map(function (order) { return order.id; }), [1008]);
});

test('CURRENT BEHAVIOUR: string settlement amount is added as a number', function () {
  var customer = { id: 1, name: 'Meera Joshi', openingBalance: 0, totalBilled: 2432.01, totalSettled: 1200 };
  var db = { customers: [customer], nextSettlementId: 1, settlements: [] };
  var result = ledger.recordSettlement(db, 1, '500', 'upi', 'payment');
  assert.equal(customer.totalSettled, 1700);
  assert.equal(customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: date normalization supports fiscal year calculation', function () {
  assert.equal(dates.normalizeDateKey('15/03/2022'), '2022-03-15');
  assert.equal(dates.normalizeDateKey('2022-03-15'), '2022-03-15');
  assert.equal(dates.getFiscalYear('15/03/2022'), 'FY21-22');
  assert.equal(dates.getFiscalYear('15/04/2022'), 'FY22-23');
});
