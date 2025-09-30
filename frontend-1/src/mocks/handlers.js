import { http, HttpResponse } from 'msw';

export const handlers = [
  http.post('/api/payment/razorpay/create-order', async ({ request }) => {
    const body = await request.json();
    const amount = body?.amount ?? 0;
    return HttpResponse.json({ id: 'order_mock_123', amount, currency: 'INR' });
  }),

  http.post('/api/order', async ({ request }) => {
    const body = await request.json();
    if (!body?.currentUser?.id) {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    return HttpResponse.json({ ok: true, id: 1 });
  }),
];
