const SITE = "MLB";

export default async (request) => {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return Response.json({ error: "Digite pelo menos 2 caracteres." }, { status: 400 });
  }

  try {
    const apiUrl = new URL(`https://api.mercadolibre.com/sites/${SITE}/search`);
    apiUrl.searchParams.set("q", q);
    apiUrl.searchParams.set("limit", "24");
    apiUrl.searchParams.set("sort", "price_asc");

    const headers = { "Accept": "application/json" };
    if (process.env.MERCADOLIVRE_ACCESS_TOKEN) {
      headers.Authorization = `Bearer ${process.env.MERCADOLIVRE_ACCESS_TOKEN}`;
    }

    const upstream = await fetch(apiUrl, { headers });
    if (!upstream.ok) {
      const detail = await upstream.text();
      console.error("Mercado Livre API:", upstream.status, detail.slice(0, 500));
      return Response.json({
        error: upstream.status === 401 || upstream.status === 403
          ? "O Mercado Livre exige autorização para esta consulta. Configure o acesso da API."
          : "O serviço de pesquisa do Mercado Livre não respondeu como esperado."
      }, { status: 502 });
    }

    const data = await upstream.json();
    const results = (data.results || []).map((p) => ({
      id: p.id,
      title: p.title,
      price: p.price,
      originalPrice: p.original_price || null,
      thumbnail: (p.thumbnail || "").replace("-I.jpg", "-O.jpg"),
      permalink: p.permalink,
      condition: p.condition,
      sellerId: p.seller?.id || null,
      sellerName: p.seller?.nickname || null,
      sellerPower: p.seller?.seller_reputation?.power_seller_status || null,
      sellerLevel: p.seller?.seller_reputation?.level_id || null,
      shippingFree: Boolean(p.shipping?.free_shipping),
      currency: p.currency_id
    }));

    return Response.json({ source: "Mercado Livre", results });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Erro ao consultar os anúncios." }, { status: 500 });
  }
};

export const config = { path: "/api/mercadolivre-search" };
