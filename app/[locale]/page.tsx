import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { HomeContact } from "../components/HomeContact";
import { PhotoRail } from "../components/PhotoRail";
import { VillaPicker } from "../components/VillaPicker";
import { isSupportedLocale } from "../i18n/getMessages";
import { getPageContent, getVillaContent } from "../lib/strapi";

const MAP_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d679.625034542714!2d14.713653386830547!3d45.17470800163428!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47637b8b1475e16f%3A0x6e62c1f71f20026a!2sKu%C4%87e%20kamene%20d.o.o.!5e1!3m2!1sde!2shr!4v1785511855481!5m2!1sde!2shr";

const ROOM_PHOTOS = [
  "/villas/ivanka/8.jpeg",
  "/villas/milka/13.jpeg",
  "/villas/vesna/17.jpeg",
  "/villas/milka/15.jpeg",
  "/villas/vesna/15.jpeg",
  "/villas/vesna/10.jpeg",
  "/villas/ivanka/7.jpeg",
  "/villas/milka/22.jpeg",
];

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) notFound();
  setRequestLocale(locale);

  const [t, villas, cms] = await Promise.all([
    getTranslations({ locale }),
    getVillaContent(locale),
    getPageContent(locale),
  ]);

  return (
    <>
      <Header locale={locale} home />
      <main>
        <section className="grid items-stretch md:grid-cols-2">
          <div className="flex flex-col items-start justify-center py-10 pr-[clamp(1.25rem,5vw,4rem)] pl-[max(clamp(1.25rem,3vw,2.5rem),calc((100vw-75rem)/2))]">
            <h1 className="font-display text-[clamp(2.6rem,5vw,4rem)] leading-[1.06] text-balance">
              {cms?.heroHeadline ?? t("hero.headline")}
            </h1>
            <p className="mt-6 max-w-lg text-[1.19rem]">{cms?.heroSubheadline ?? t("hero.subheadline")}</p>
            <a href="#villas" className="button mt-8">
              {cms?.heroCta ?? t("hero.cta")}
            </a>
          </div>
          <div className="relative min-h-[18rem] sm:min-h-[24rem] lg:min-h-[35rem]">
            <Image
              src="/villas/milka/4.jpeg"
              alt=""
              fill
              preload
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-[40%_50%]"
            />
          </div>
        </section>

        <section id="villas" className="wrap py-20 sm:py-24">
          <VillaPicker
            villas={villas}
            title={cms?.villasTitle ?? t("doors.title")}
            subtitle={cms?.villasSubtitle ?? t("sections.villas.subtitle")}
          />
        </section>

        <section id="grounds" className="bg-stone">
          <div className="wrap py-20 sm:py-24">
            <div className="grid items-end gap-x-16 gap-y-5 lg:grid-cols-[2fr_3fr]">
              <h2 className="title">{t("sections.grounds.title")}</h2>
              <p>{cms?.storyP2 ?? t("sections.story.paragraph2")}</p>
            </div>
            <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-6">
              <Photo src="/villas/vesna/20.jpeg" className="col-span-2 aspect-[3/2] sm:col-span-3" />
              <Photo src="/villas/vesna/21.jpeg" className="col-span-2 aspect-[3/2] sm:col-span-3" />
              <Photo src="/villas/vesna/19.jpeg" className="aspect-[4/3] sm:col-span-2" />
              <Photo src="/villas/milka/9.jpeg" className="aspect-[4/3] sm:col-span-2" />
              <Photo src="/villas/milka/8.jpeg" className="col-span-2 aspect-[4/3] sm:col-span-2" />
            </div>
          </div>
        </section>

        <PhotoRail
          images={ROOM_PHOTOS}
          title={t("sections.rooms.title")}
          text={cms?.storyP4 ?? t("sections.story.paragraph4")}
          prevLabel={t("sections.rooms.prev")}
          nextLabel={t("sections.rooms.next")}
        />

        <section className="wrap grid gap-x-16 gap-y-8 pb-20 sm:pb-24 lg:grid-cols-2">
          <div>
            <h2 className="title">{t("sections.place.title")}</h2>
            <div className="mt-6 grid gap-4">
              <p>{cms?.storyP1 ?? t("sections.story.paragraph1")}</p>
              <p>{cms?.storyP5 ?? t("sections.story.paragraph5")}</p>
              <p>{cms?.storyP3 ?? t("sections.story.paragraph3")}</p>
              <p>{cms?.storyP6 ?? t("sections.story.paragraph6")}</p>
            </div>
          </div>
          <iframe
            title={t("sections.location.mapTitle")}
            src={MAP_URL}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-80 w-full bg-stone lg:h-full"
          />
        </section>

        <section id="contact" className="grid bg-stone md:grid-cols-2">
          <div className="relative min-h-72">
            <Image
              src="/villas/ivanka/14.jpeg"
              alt=""
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-[45%_50%]"
            />
          </div>
          <div className="py-16 pr-[max(clamp(1.25rem,3vw,2.5rem),calc((100vw-75rem)/2))] pl-[clamp(1.25rem,5vw,4rem)] sm:py-20">
            <h2 className="title">{cms?.contactTitle ?? t("sections.contact.title")}</h2>
            <p className="mt-4 mb-8">{cms?.contactText ?? t("sections.contact.text")}</p>
            <HomeContact villas={villas.map((villa) => villa.name)} />
          </div>
        </section>
      </main>
      <Footer copyright={t("footer.copyright")} disclaimer={t("footer.disclaimer")} />
    </>
  );
}

function Photo({ src, className }: { src: string; className: string }) {
  return (
    <div className={`relative ${className}`}>
      <Image src={src} alt="" fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
    </div>
  );
}
