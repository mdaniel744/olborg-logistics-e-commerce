# Olborg Logistics SEO audit and implementation

Audit date 30 November 2026. This report covers the Polish and German Next.js storefront. It compares the public site with the local update and documents the decisions required before publication. The separate [keyword map, inventory of affected pages, and internal linking matrix](seo-page-map.md) give each commercial page its own search intent.

## Public site baseline

The read-only crawl requested 93 paths across the homepages, shop, eight category pairs, legal and help pages, guides, sitemap URLs, 26 product URLs, and three search or pagination probes. It received 91 HTML responses with status 200. The two 404s were the saved-list URLs, which belong to the unpublished redesign. Cart, checkout and confirmation sometimes returned a shell without an H1, which is expected for session-based, non-indexable flows. No substantive content page was missing its main heading. Robots and sitemap both returned HTTP 200. Sitemap listed 82 URLs. The public feed returned four offers in each market during the baseline check.

| Priority | Finding | Implementation |
|---|---|---|
| P0 | Both homepages, both shop pages, and all 16 category pages exposed zero product links in initial HTML. Sitemap could find products, while normal browsing required JavaScript. | Render product listing data and canonical product anchors on the server. Keep responsive filters and the original return-to-results behavior after hydration. |
| P0 | Raw German pages identified the entire HTML document as Polish. Facets and search permutations in the sample stayed indexable despite canonicalizing to the shop. | Resolve the document language from the actual request. Use reciprocal localized head metadata on eligible pages. Keep search, sort and filters usable with a clean canonical and `noindex,follow`. Give valid clean pagination its own canonical and return a 404 for out-of-range unfiltered pages when inventory is known. |
| P0 | Catalog data contains a 10/20 ft conflict and 13 suspicious width fields whose values resemble container lengths. Some descriptions mixed languages or repeated generic national detail. | Flag the conflicting variant for verification, exclude its disputed length from filters and its URLs from index, sitemap and feed eligibility, and show the verification need on the storefront. Suppress misleading width and unverified transport claims. Use exact variants with regional wording, confirmed catalog values and separate reference guidance. |
| P1 | Category navigation recommended the same first few pages regardless of buyer intent. The buying section lacked focused price, payload and condensation coverage. | Provide relevant category alternatives and guides. Expand the six existing guides and add three bilingual guides without changing existing slugs. |
| P1 | Sample pages lacked Open Graph metadata. Product gallery alt attributes existed but often identified only the product and the image position. | Add representative share images and localized Open Graph metadata. Describe the visible subject of each audited gallery photo in both languages. Retain existing asset URLs. |
| P1 | Baseline crawl found Product and FAQPage markup, with no detected organization, website, breadcrumb, or article markup. | Emit supported server-rendered product, organizational, return-policy, breadcrumb and article structured data from current public facts. |
| P2 | Search Console indexing issues, queries, conversion data and real-user vitals are private account data. | Leave the public technical baseline and define how to measure the release. Use account data when authorized. |

The repository is an App Router storefront with a public, read-only Supabase catalog and existing checkout and quote integrations. A snapshot of the pre-SEO `src`, `tests`, and `docs` working files was preserved separately at baseline commit `ff164f5`. The local shopping redesign, prices, stock counts, product URLs, and CMS records were retained.

## Competitors and content gaps

| Sample | What helps the buyer | Olborg response |
|---|---|---|
| [Eco Containers, used 20 ft PL](https://ecocontainers.pl/typ/kontener-morski/20dc) | Core dimensions and gross and net amounts sit near the transaction controls. | Keep gross pricing near the action and explain door clearances, verified dimensions and the limits of pallet estimates. |
| [Contivus, sale assortment PL](https://contivus.pl/kontenery-na-sprzedaz/) | Filters distinguish condition, type and confirmed depot locations. Individual product cards are linked in the listing. | Expose product links in initial HTML and offer searches by class, variant and RAL. Keep delivery coverage at verified country level. |
| [SKB, 20 ft category DE](https://skbcontainerhandel.com/product-category/20ft-containers/) | Product types, comparative price information and delivery terms help shoppers compare upfront. | Place matching offers before detailed education, then link to a pricing guide with Olborg’s own configured charges. |
| [KS Containers, sale assortment DE](https://ks-containers.com/container/seecontainer/) | Distinct door configurations, sample-image captions and price basis appear near each model. | Provide clearly labeled category examples and product-specific gallery text, and distinguish side access from extra height. |

The comparison identifies useful purchasing information in sampled public PL and DE search results. Depot addresses, inspection programs, stock, competitor prices and commercial claims belong to those sellers.

## Commercial and educational changes

- All eight category pairs retain their clean URLs. Results appear before detailed use cases. Each category provides a tailored buying consideration, next comparison, price guidance, delivery path, and FAQs.
- All 13 active product variants retain their Polish and German URLs. Each page presents an updated title, brief near the gallery and price, buyer-specific details and questions, verified specification table, and relevant alternatives or guides. The disputed variant retains its route with a verification notice.
- The homepage links to canonical size and condition pages as well as quick filters. The FAQ answers are in initial HTML and link to the applicable prices, delivery, order or return information.
- The guide hub connects nine bilingual guides through five clusters. Three guides cover payload and CSC, purchase price including delivery, and condensation. Existing articles retain their paths. Sources and review dates are shown in the articles.

### Research register

Sources were reviewed on 30 November 2026. Carrier and manufacturer figures are examples for the stated equipment. Olborg’s confirmed catalog fields describe the actual listing.

| Source | Use |
|---|---|
| [Hapag-Lloyd equipment specifications](https://www.hapag-lloyd.com/en/services-information/cargo-fleet/container.html), [Hapag-Lloyd technical book](https://static-cf.hapag-lloyd.com/content/dam/website/downloads/press_and_media/publications/15211_Container_Specification_engl_Gesamt_web.pdf) and [DSV High Cube reference](https://www.dsv.com/en-gb/our-solutions/modes-of-transport/sea-freight/shipping-container-dimensions/high-cube-dry-container) | Size classes, aperture and interior examples, cubic capacity, tare and permissible payload |
| [IMO Convention for Safe Containers](https://www.imo.org/en/about/conventions/pages/international-convention-for-safe-containers-(csc).aspx) and [BIC CSC plate](https://www.bic-code.org/csc-combined-data-plate/) | Reading a CSC plate and the distinction between appearance, condition and approval |
| [IMO, ILO and UNECE CTU Code](https://unece.org/transport/intermodal-transport/imoilounece-code-practice-packing-cargo-transport-units-ctu-code) | Packing, cargo distribution, inspection and condensation |
| [RAL 5010](https://www.ral-farben.de/farbe/ral-classic/ral-5010/9173) and [RAL 7042](https://www.ral-farben.de/farbe/ral-classic/ral-7042/9256) | Verify the color terminology against the catalog code |
| [Google e-commerce URL guidance](https://developers.google.com/search/docs/specialty/ecommerce/designing-a-url-structure-for-ecommerce-sites), [Google Image SEO guidance](https://developers.google.com/search/docs/appearance/google-images), and [Merchant Center image attributes](https://support.google.com/merchants/answer/6324370) | Canonicals, URL variants, selection of share images, contextual alt text and feed photos |

## Metadata, media and structured data

| Page class | Visible and head changes |
|---|---|
| Home, shop, delivery, help and policy | Dedicated title and description, localized canonical and alternate where appropriate, social preview, factual H1 and clear parent links |
| Products | Derived title and summary for the exact size/type/condition/color when verified. Canonical excludes browsing state and existing aliases redirect permanently. Schema and feed take price and availability from the same normalized market data used on the page. |
| Categories and guides | Independent titles and descriptions, selected share images, cross-language siblings, and breadcrumbs. Articles include a publisher and research notes from the actual Olborg storefront. |
| Search and transactions | Parameter search and facets receive noindex. Bag, saved list, checkout and order confirmation stay out of the sitemap. |

157 existing product-gallery assets were reviewed by visual subject. Their localized alt descriptions follow the media identity when photos are reordered. Catalogue cards show up to four distinct photos per listing, and product pages provide the full gallery. The first useful photo is prioritized, additional images use responsive lazy loading, and category examples are identified as such. Product URLs in the sitemap include corresponding image entries and eligible Merchant items can include additional product photos. The existing remote image names and URLs stay in place. Source-side original filenames, dimensions, compression, and media-library captions require verified CMS assets and an image migration plan before changing the URLs.

JSON-LD covers the public seller, website, visible breadcrumbs, localized articles, exact products and eligible offers, and the published return-policy URL. It uses only verified identity and offer fields. Structured delivery handling and transit durations require separately verified operating ranges. ProductGroup markup and merges require reliable evidence about the relationship between same-color offers. A public-address LocalBusiness listing, ratings, and unverified manufacturer identifiers would require verified inputs.

## Local production verification

- The crawl checked 99 paths and received 98 successful HTML responses. The remaining request deliberately tested a results page beyond the current catalogue and received the expected 404. All 86 sitemap URLs were reachable through internal links. The crawl found zero duplicate titles, missing or duplicate canonicals, incorrect document languages, nonreciprocal language alternatives, or invalid JSON-LD syntax. The four initial HTML responses without H1s were the two localized checkout and confirmation routes, which depend on browser session state.
- All 20 home, shop and category landing pages contain product links in initial HTML. The crawl checked 1,730 image elements and found an alt attribute on each. Decorative images can intentionally have empty alt text. All 26 localized product pages and the three new guide pairs passed route checks.
- The local Merchant feed contains three eligible offers per market. All three offers in each market matched their landing-page price, currency and stock. The one offer excluded from each baseline feed was the white RAL 9010 High Cube with conflicting size data.
- The production build, lint, type checking, and 70 automated tests passed. Browser checks covered German variant selection by keyboard, restoring the filtered product results, a guide table at a 390 px viewport, and an in-stock item through the German checkout total. Checkout verification stopped before order submission.

## Release checks and decisions

1. Confirm the actual size of the white RAL 9010 High Cube and correct its source record. Check the 13 flagged width inputs against unit data sheets, with separate external width, door aperture and interior measurements. Verify any floor, payload and current CSC evidence before showing those as confirmed values.
2. Determine whether the two grey RAL 7042 20 ft High Cube listings represent distinct units or a duplicate offer. Confirm SKUs or unit identifiers, images, and exact descriptions before changing URLs or adding ProductGroup markup.
3. Confirm the current registered office from KRS, separate from contact or depot addresses. Verify returns/depot details and split handling and transit times before adding any associated structured fields. Follow the separate [Merchant readiness audit](merchant-seo-audit.md).
4. After publication, run Google’s Rich Results Test for one normal product, one guide, and one excluded variant. Check Search Console URL Inspection, submit the canonical sitemap, and review PL/DE Merchant feed diagnostics. Production account actions and the Google fetch were outside this local implementation.
5. Verify the production image size requirements on the actual public photo files before changing them. Recheck field Core Web Vitals when sufficient field data is available.

## Performance measurement

Capture the 28 days before release and compare with the following 28-day periods, with a 90-day view for slower queries. Split Polish and German results by size/type category, individual product, and guide. Track indexed priority URLs, non-brand impressions, clicks, CTR and average position in Search Console. Review sitemap exclusions, broken links, canonical conflicts, structured-data errors and Merchant item issues each week. Check mobile and desktop page experience separately.

Use existing analytics only if enabled and consented. Track product views, guide-to-catalog clicks, add-to-cart actions, quote confirmations, completed purchases and organic conversion rate alongside engagement time. Note seasonality, availability and feed changes. Review listings and content quarterly against actual queries, without publishing pages for unsupported products or unverified local service areas.

Commercial and residential uses are covered in the category and product guidance. Create a dedicated applications cluster when search and enquiry data show which uses warrant deeper coverage and Olborg can supply verified examples. Start with storage, construction sites or other uses matched to the current catalogue. Expand into conversions or site-specific permitting only with evidence for the services and jurisdictions described.
