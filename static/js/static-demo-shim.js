(() => {
  const SITE_DEMO = {"demo_label": "Portfolio storefront", "demo_preset_only": false, "demo_types": [{"id": "portfolio", "label": "Portfolio"}, {"id": "opportunities", "label": "Opportunities"}, {"id": "details", "label": "Details"}], "demo_items": [{"name": "Travel & Mobility Pair", "provider": "eboarding.com · e-boarding.com", "detail": "Flight, rail, and stay discovery paired with flexible day-by-day trip planning.", "price": "Ranks #02–#03", "meta": "2 exact-match travel domains", "badge": "Flagship", "types": ["portfolio", "opportunities", "details"]}, {"name": "Commerce Operations Suite", "provider": "bizstock.com · bizorders.com · bizcustomer.com · bizcredit.com", "detail": "End-to-end B2B and retail stack spanning inventory, fulfillment, CRM, and trade credit.", "price": "Ranks #04–#07", "meta": "4 commercial SaaS domains", "badge": "Commerce Bundle", "types": ["portfolio", "opportunities", "details"]}, {"name": "Enterprise Ops & Workspace Cluster", "provider": "eadmin.com · bizsystem.com · bizdesktop.com · bizscreen.com", "detail": "Executive admin, infrastructure health, cloud workspaces, and live NOC wallboards.", "price": "Ranks #08–#18", "meta": "8 operational domains", "badge": "Operations", "types": ["portfolio", "opportunities", "details"]}, {"name": "Knowledge & Dialogue Trio", "provider": "kmportal.com · e-km.com · bizdialog.com", "detail": "Enterprise SOP documentation, expert findability, and omnichannel customer routing.", "price": "Ranks #10–#12", "meta": "3 knowledge & comms domains", "badge": "Knowledge", "types": ["portfolio", "details"]}, {"name": "Facilities & Reading Specialists", "provider": "e-facilities.com · readingcues.com", "detail": "Workplace floorplan & maintenance management plus an editorial reading-cue companion.", "price": "Ranks #19–#20", "meta": "2 vertical specialists", "badge": "Specialist", "types": ["portfolio", "details"]}, {"name": "Direct Portfolio Acquisition", "provider": "bizdeal.com", "detail": "Acquire individual domains or negotiate a multi-domain vertical bundle directly.", "price": "Open to offers", "meta": "Escrow-ready transfer", "badge": "Direct Sale", "types": ["portfolio", "opportunities", "details"]}]};
  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (!origFetch) return;

  function buildDemoPayload(urlString) {
    const parsed = new URL(urlString, window.location.origin);
    const validTypes = new Set(SITE_DEMO.demo_types.map((t) => t.id));
    const kind = (parsed.searchParams.get("type") || SITE_DEMO.demo_types[0].id).toLowerCase();
    if (!validTypes.has(kind)) {
      return { status: 400, body: { error: "Choose one of the available demo categories." } };
    }
    const rawQuery = SITE_DEMO.demo_preset_only
      ? ""
      : (parsed.searchParams.get("query") || "").trim().slice(0, 120);
    let items = SITE_DEMO.demo_items.filter((item) => item.types.includes(kind));
    if (rawQuery && !SITE_DEMO.demo_preset_only) {
      const needle = rawQuery.toLowerCase();
      items = [...items].sort((a, b) => {
        const aHit = Object.values(a).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        const bHit = Object.values(b).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        return aHit - bHit;
      });
      items = items.map((item) => ({ ...item, name: `${rawQuery} · ${item.name}` }));
    }
    return {
      status: 200,
      body: {
        demo: true,
        type: kind,
        query: rawQuery,
        label: SITE_DEMO.demo_label,
        results: items.slice(0, 3),
      },
    };
  }

  window.fetch = function staticDemoFetch(input, init) {
    const urlStr = typeof input === "string" ? input : (input && input.url) || "";
    if (/(^|\/)(api\/demo|api\/search)(\?|$)/.test(urlStr)) {
      const res = buildDemoPayload(urlStr);
      return Promise.resolve(
        new Response(JSON.stringify(res.body), {
          status: res.status,
          headers: { "Content-Type": "application/json" },
        })
      );
    }
    return origFetch(input, init);
  };
})();
