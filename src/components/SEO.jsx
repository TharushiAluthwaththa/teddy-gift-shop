
import { Helmet } from "react-helmet-async";

function SEO({
  title,
  description,
  noIndex = false,
}) {
  const siteName = "LUVINA";

  const pageTitle = title
    ? `${title} | ${siteName}`
    : "LUVINA | Handmade Flowers, Lamps & Gifts in Sri Lanka";

  const pageDescription =
    description ||
    "Discover beautiful handmade flowers, decorative lamps and unique gifts at LUVINA. Shop online with islandwide delivery across Sri Lanka.";

  return (
    <Helmet>
      <title>{pageTitle}</title>

      <meta
        name="description"
        content={pageDescription}
      />

      <meta
        name="robots"
        content={
          noIndex
            ? "noindex, nofollow"
            : "index, follow"
        }
      />

      <meta
        property="og:title"
        content={pageTitle}
      />

      <meta
        property="og:description"
        content={pageDescription}
      />

      <meta
        property="og:type"
        content="website"
      />

    </Helmet>
  );
}

export default SEO;
