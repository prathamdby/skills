import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { catalog } from "../catalog";
import { Directory } from "../Directory";
import { Explorer } from "../Explorer";
import { Installer } from "../Installer";
import { ScrollArea } from "../ScrollArea";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await context.queryClient.query(catalog);
  },
  component: Home,
});

function Home() {
  const { data } = useSuspenseQuery(catalog);
  return (
    <ScrollArea>
      <Directory total={data.length} installer={<Installer />}>
        <Explorer skills={data} />
      </Directory>
    </ScrollArea>
  );
}
