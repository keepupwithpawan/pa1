import type { MagazinePage, TileSize } from "../types";

const photo = (path: string, size: TileSize) => ({
  src: `https://res.cloudinary.com/pa1/image/upload/${path}`,
  size,
});

export const MAGAZINE_PAGES: MagazinePage[] = [
  {
    id: "page-1",
    content: {
      kind: "cover",
      headline: "A little bit\nof everything.",
      image:
        "https://res.cloudinary.com/pa1/image/upload/v1775834846/100_0658_h05ndy.jpg",
    },
  },
  {
    id: "page-2",
    content: {
      kind: "article",
      blocks: [
        {
          type: "text",
          text: "You probably read that clickbaity headline first. See that's user psychology at play *(if you didn't then you're not a normal user - it's your fault :-p)*. Hello, I am Pawan! If you are here, you want to explore more than just my technical side. Well, to be honest I love this side of me more than my tech-bro persona. There is no way I could write this long ass paragraph as a personal magazine on my [front-end portfolio](https://www.pawankamat.com).",
        },
        { type: "heading", text: "PAWAN DOESN'T LIKE TECH INDUSTRY?" },
        {
          type: "text",
          text: "I was always the creative types, I was 5 years old when my mom enrolled me in art class because she could see I had the knack for drawing. I did art class till 8th grade and got an A in Elementary and Intermediate state level drawing exams. I also used to shoot and make short films and compilations of our family trips since I was little. My dad always loved photography and videography and that was passed onto me as well hehe.\n\nThat's not all, let me be a little more braggadocious, I have a Blue-1 belt in Taekwondo, I was the captain of both the Under-16 and Under-19 Football teams at my high school. I was also the General Secretary of the Student's Council at my engineering college and also I am my coolest cousin's favourite cousin (that's a merit too!)",
        },
      ],
    },
  },
  {
    id: "page-3",
    content: {
      kind: "article",
      blocks: [
        {
          type: "text",
          text: "Now here are a few things I would like you to see. I record everyday memories on the regular and turn them into short film by writing a script around the clips and release them on YouTube. You can check out some of my films [here](https://www.youtube.com/@keepupwithpawan). I actually started a film making venture with one of my closest friend in college but we both got so busy after putting out 1 film that we never got to make another one. The venture was called [Directed By Them](https://www.youtube.com/@DirectedByThem).",
        },
        { type: "heading", text: "FUN FACT: I HAD A STARTUP!" },
        {
          type: "text",
          text: "Before graduating me and 3 of my friends started Vetra, it was a pinterest alternative but for developers. It had a curated collection of projects, portfolios, landing pages and more with their live site, the Github Repo, the dev details and more. But since 2 of my friends moved to US to pursue their master's, we decided to give it a rest.\n\nHere are few of the important links:",
        },
        {
          type: "links",
          items: [
            { label: "LinkedIn", color: "#0077b5", href: "https://www.linkedin.com/in/pawankamat" },
            { label: "GitHub", color: "#24292e", href: "https://github.com/keepupwithpawan" },
            { label: "Pinterest", color: "#e60023", href: "https://in.pinterest.com/keepupwithpawan" },
            { label: "Instagram", color: "#c13584", href: "https://www.instagram.com/keepupwithpawan" },
          ],
        },
      ],
    },
  },
  {
    id: "page-4",
    content: {
      kind: "gallery",
      title: "Gallery",
      images: [
        photo("v1775845843/100_0628_g5llq4.jpg", "large"),
        photo("v1775845864/100_0730_lga8pq.jpg", "small"),
        photo("v1775845877/100_0738_djo5jl.jpg", "small"),
        photo("v1775845899/100_0723_g5jfwk.jpg", "small"),
        photo("v1775845965/653668010_18096341099075239_2060828916065555154_n_mczt2w.webp", "large"),
        photo("v1775845952/669653454_18577546972026972_6718318350358987408_n_kckkmf.webp", "small"),
      ],
    },
  },
  {
    id: "page-5",
    content: {
      kind: "article",
      blocks: [
        { type: "heading", text: "THE TIME I DIRECTED A BRAND CAMPAIGN!" },
        {
          type: "text",
          text: "So back in January of 2021 I was approached by my dear friend Arya Sawant (Co-Founder of [1PX](https://onepx.in/) and Founder of [BayRack Clothing](https://www.instagram.com/bayrack.in/)) to shoot a brand campaign for his latest drop. I was working with my friend [Aahana Bobade](https://www.instagram.com/aahanabobade1/) on DirectedByThem and we decided to do this shoot under our brand.\n\nHere are few of the important links:",
        },
        {
          type: "links",
          items: [
            { label: "my fav reel", color: "#c13584", href: "https://www.instagram.com/reel/DFYAJWNyJ-R/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==" },
            { label: "bayrack insta", color: "#c13584", href: "https://www.instagram.com/bayrack.in" },
            { label: "directedbythem insta", color: "#c13584", href: "https://www.instagram.com/directedbythem/" },
          ],
        },
      ],
    },
  },
  {
    id: "page-6",
    content: {
      kind: "gallery",
      title: "Gallery",
      images: [
        photo("v1777473765/Shot_14_rtlwqt.jpg", "large"),
        photo("v1777473765/Shot_2_tb2poj.jpg", "small"),
        photo("v1777473765/Shot_3_yboo7u.jpg", "medium"),
        photo("v1777473766/Shot_12_fvrzx7.jpg", "tall"),
        photo("v1777473766/Shot_6_ocmlzf.jpg", "small"),
        photo("v1777473771/Shot_10_vhopu2.jpg", "full"),
      ],
    },
  },
];
