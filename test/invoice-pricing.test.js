'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var pricing = require('../lib/pricing');
var invoice = require('../lib/invoice');

function orderLines(price, coupon) {
  return {
    coupon: coupon || '',
    items: [{
      id: 1,
      sku: 'RICE-001',
      name: 'Rice',
      hsn: '1006',
      price: price,
      qty: 1
    }]
  };
}

test('invoice matches checkout GST slab and split for HSN order lines', function () {
  var order = orderLines(100);
  var billed = pricing.computeTotals(order.items, order.coupon);
  var invoiced = invoice.computeInvoiceFigures(order);

  assert.deepEqual(
    {
      gstPercent: invoiced.rows[0].gstPercent,
      tax: invoiced.tax,
      cgst: invoiced.cgst,
      sgst: invoiced.sgst,
      total: invoiced.total
    },
    {
      gstPercent: billed.lines[0].gstPercent,
      tax: billed.tax,
      cgst: billed.cgst,
      sgst: billed.sgst,
      total: billed.total
    }
  );
});

test('invoice matches checkout discount and GST for SAVE10', function () {
  var order = orderLines(1000, 'SAVE10');
  var billed = pricing.computeTotals(order.items, order.coupon);
  var invoiced = invoice.computeInvoiceFigures(order);

  assert.deepEqual(
    { discount: invoiced.discount, tax: invoiced.tax, total: invoiced.total },
    { discount: billed.discount, tax: billed.tax, total: billed.total }
  );
});

test('invoice matches checkout maximum discount for SAVE10', function () {
  var order = orderLines(3000, 'SAVE10');
  var billed = pricing.computeTotals(order.items, order.coupon);
  var invoiced = invoice.computeInvoiceFigures(order);

  assert.deepEqual(
    { discount: invoiced.discount, tax: invoiced.tax, total: invoiced.total },
    { discount: billed.discount, tax: billed.tax, total: billed.total }
  );
});
