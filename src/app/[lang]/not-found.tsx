import { Container } from "@/components/blocks";
import { NotFoundLinks, NotFoundSearch } from "@/components/not-found-ways";
import { PageHero } from "@/components/page-ui";

// not-found has no access to params, so it is bilingual by design: Macedonian first, English under it.
export default function NotFound() {
  return (
    <main className="flex flex-col gap-8 pb-4 md:gap-12">
      <Container className="md:pt-6">
        <PageHero
          src="/city/pruga.webp"
          position="50% 60%"
          title="Оваа страница не постои"
          lead={<>Можеби е преместена или веќе не е активна.<span lang="en" className="mt-1 block text-white/85">This page doesn’t exist or is no longer active.</span></>}
        >
          <div className="mt-2 flex w-full justify-center">
            <NotFoundSearch />
          </div>
        </PageHero>
      </Container>
      <Container>
        <NotFoundLinks />
      </Container>
    </main>
  );
}
