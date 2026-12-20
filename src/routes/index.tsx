import { createFileRoute } from "@tanstack/react-router";
import { DirectoryHome } from "../components/directory";
import { items, pricedItems } from "../lib/catalog";
import { getMessagesSync, loadMessages, registerMessages } from "../lib/i18n";
import { formatTemplate } from "../lib/labels";
import { buildCleanHead } from "./__root";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const locale = context.getLocale();
    const messages = await loadMessages(locale);
    return { locale, messages };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? "en";
    const t = loaderData?.messages ?? getMessagesSync(locale);
    return buildCleanHead({
      locale,
      pathname: "/",
      title: `${t.heroTitle} | TimeMerlin`,
      description: formatTemplate(t.heroSub, { count: items.length, priced: pricedItems.length }),
    });
  },
  component: IndexRoute,
});

function IndexRoute() {
  const { locale, messages } = Route.useLoaderData();
  registerMessages(locale, messages);
  return <DirectoryHome locale={locale} t={messages} />;
}
