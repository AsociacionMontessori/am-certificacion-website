export function stripeDestination(value, portal = false) {
  const origin = portal ? 'https://billing.stripe.com' : 'https://checkout.stripe.com';
  try {
    const target = new URL(typeof value === 'string' ? value : '');
    if (target.origin === origin && !target.username && !target.password) return target.href;
  } catch {
    // Destino incompleto o navegador sin URL.canParse: fallar sin redirigir.
  }
  throw new Error('No se pudo confirmar el destino del pago. Vuelve a intentarlo.');
}
