import { env } from '../../config/env';
import type { OrderDto } from './order.types';

export interface OrderEmailContent {
  subject: string;
  text: string;
  html: string;
}

const money = (value: number, currency: string): string => {
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
};

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/gu, (char) => {
    switch (char) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });

/**
 * Builds the buyer-facing order confirmation email. Rendered as both plain
 * text and HTML so it works across mail clients.
 */
export const buildOrderConfirmationEmail = (order: OrderDto): OrderEmailContent => {
  const subject = `${env.APP_NAME} order ${order.orderNumber} confirmed`;

  const itemLines = order.shipments.flatMap((shipment) =>
    shipment.items.map(
      (item) => `  • ${item.title} × ${item.quantity} — ${money(item.lineTotal, order.currency)}`,
    ),
  );

  const text = [
    `Hi ${order.customerName},`,
    '',
    `Thank you for your purchase! Your order ${order.orderNumber} has been confirmed.`,
    `Placed: ${new Date(order.placedAt).toUTCString()}`,
    `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
    '',
    'Items:',
    ...itemLines,
    '',
    `Items subtotal: ${money(order.itemsTotal, order.currency)}`,
    `Shipping: ${order.shippingTotal === 0 ? 'Free' : money(order.shippingTotal, order.currency)}`,
    `Total: ${money(order.grandTotal, order.currency)}`,
    '',
    `Shipping to: ${order.address}`,
    '',
    `Track your order any time at ${env.APP_NAME} → Track Order using ID ${order.orderNumber}.`,
    '',
    `— The ${env.APP_NAME} team`,
  ].join('\n');

  const shipmentBlocks = order.shipments
    .map((shipment) => {
      const rows = shipment.items
        .map(
          (item) => `
            <tr>
              <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;">${escapeHtml(item.title)}</td>
              <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:center;">${item.quantity}</td>
              <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:right;">${money(item.lineTotal, order.currency)}</td>
            </tr>`,
        )
        .join('');

      return `
        <h3 style="margin:20px 0 4px;font-size:15px;color:#0f172a;">${escapeHtml(shipment.vendorName)}</h3>
        <p style="margin:0 0 8px;font-size:12px;color:#64748b;">Tracking #${escapeHtml(shipment.trackingNumber)} · ${escapeHtml(shipment.estimatedDelivery)}</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;color:#334155;">
          <thead>
            <tr>
              <th style="text-align:left;padding:4px 0;font-size:11px;text-transform:uppercase;color:#94a3b8;">Item</th>
              <th style="text-align:center;padding:4px 0;font-size:11px;text-transform:uppercase;color:#94a3b8;">Qty</th>
              <th style="text-align:right;padding:4px 0;font-size:11px;text-transform:uppercase;color:#94a3b8;">Total</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>`;
    })
    .join('');

  const html = `
    <div style="font-family:Inter,Segoe UI,Arial,sans-serif;max-width:640px;margin:0 auto;color:#0f172a;">
      <div style="background:#2563eb;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <h1 style="margin:0;font-size:20px;">Thanks for your purchase!</h1>
        <p style="margin:6px 0 0;font-size:14px;opacity:0.9;">Order ${escapeHtml(order.orderNumber)} is confirmed.</p>
      </div>
      <div style="border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px;padding:24px;">
        <p style="margin:0 0 4px;font-size:14px;">Hi ${escapeHtml(order.customerName)},</p>
        <p style="margin:0 0 16px;font-size:14px;color:#475569;">
          We're preparing your items. Here's a summary of everything in your order.
        </p>
        ${shipmentBlocks}
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:20px;">
          <tr><td style="padding:4px 0;color:#64748b;">Items subtotal</td><td style="text-align:right;">${money(order.itemsTotal, order.currency)}</td></tr>
          <tr><td style="padding:4px 0;color:#64748b;">Shipping</td><td style="text-align:right;">${order.shippingTotal === 0 ? 'Free' : money(order.shippingTotal, order.currency)}</td></tr>
          <tr><td style="padding:8px 0;font-weight:700;border-top:1px solid #e2e8f0;">Total (${escapeHtml(order.paymentMethod)})</td><td style="text-align:right;font-weight:700;border-top:1px solid #e2e8f0;">${money(order.grandTotal, order.currency)}</td></tr>
        </table>
        <p style="margin:20px 0 0;font-size:13px;color:#64748b;">Shipping to: ${escapeHtml(order.address)}</p>
        <p style="margin:16px 0 0;font-size:13px;color:#64748b;">Track your order with ID <strong>${escapeHtml(order.orderNumber)}</strong>.</p>
      </div>
    </div>`;

  return { subject, text, html };
};

/**
 * Builds the buyer-facing status update email, sent whenever a shipment (and
 * therefore the order) moves through the fulfilment lifecycle.
 */
export const buildOrderUpdateEmail = (order: OrderDto): OrderEmailContent => {
  const subject = `${env.APP_NAME} order ${order.orderNumber} update: ${order.status}`;

  const shipmentLines = order.shipments.map(
    (shipment) => `  • ${shipment.vendorName}: ${shipment.status} (tracking #${shipment.trackingNumber})`,
  );

  const text = [
    `Hi ${order.customerName},`,
    '',
    `Your order ${order.orderNumber} has a new status update.`,
    `Current status: ${order.status}`,
    `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
    '',
    'Shipment status:',
    ...shipmentLines,
    '',
    `Total: ${money(order.grandTotal, order.currency)}`,
    `Shipping to: ${order.address}`,
    '',
    `Track your order any time at ${env.APP_NAME} → Track Order using ID ${order.orderNumber}.`,
    '',
    `— The ${env.APP_NAME} team`,
  ].join('\n');

  const shipmentRows = order.shipments
    .map(
      (shipment) => `
            <tr>
              <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;">${escapeHtml(shipment.vendorName)}</td>
              <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:center;font-weight:600;color:#2563eb;">${escapeHtml(shipment.status)}</td>
              <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:right;color:#64748b;">#${escapeHtml(shipment.trackingNumber)}</td>
            </tr>`,
    )
    .join('');

  const html = `
    <div style="font-family:Inter,Segoe UI,Arial,sans-serif;max-width:640px;margin:0 auto;color:#0f172a;">
      <div style="background:#2563eb;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <h1 style="margin:0;font-size:20px;">Your order has been updated</h1>
        <p style="margin:6px 0 0;font-size:14px;opacity:0.9;">Order ${escapeHtml(order.orderNumber)} · ${escapeHtml(order.status)}</p>
      </div>
      <div style="border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px;padding:24px;">
        <p style="margin:0 0 4px;font-size:14px;">Hi ${escapeHtml(order.customerName)},</p>
        <p style="margin:0 0 16px;font-size:14px;color:#475569;">
          Here's the latest update on your order. Current status: <strong>${escapeHtml(order.status)}</strong>.
        </p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;color:#334155;">
          <thead>
            <tr>
              <th style="text-align:left;padding:4px 0;font-size:11px;text-transform:uppercase;color:#94a3b8;">Vendor</th>
              <th style="text-align:center;padding:4px 0;font-size:11px;text-transform:uppercase;color:#94a3b8;">Status</th>
              <th style="text-align:right;padding:4px 0;font-size:11px;text-transform:uppercase;color:#94a3b8;">Tracking</th>
            </tr>
          </thead>
          <tbody>${shipmentRows}</tbody>
        </table>
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:20px;">
          <tr><td style="padding:4px 0;color:#64748b;">Payment</td><td style="text-align:right;">${escapeHtml(order.paymentMethod)} (${escapeHtml(order.paymentStatus)})</td></tr>
          <tr><td style="padding:8px 0;font-weight:700;border-top:1px solid #e2e8f0;">Total</td><td style="text-align:right;font-weight:700;border-top:1px solid #e2e8f0;">${money(order.grandTotal, order.currency)}</td></tr>
        </table>
        <p style="margin:20px 0 0;font-size:13px;color:#64748b;">Shipping to: ${escapeHtml(order.address)}</p>
        <p style="margin:16px 0 0;font-size:13px;color:#64748b;">Track your order with ID <strong>${escapeHtml(order.orderNumber)}</strong>.</p>
      </div>
    </div>`;

  return { subject, text, html };
};
