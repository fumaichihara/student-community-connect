import { mkdirSync, writeFileSync, readFileSync, copyFileSync } from "node:fs";
import { createServer } from "node:http";
import { SITE } from "./src/data/site.js";

const email = SITE.contactEmail;
const link = (url, text, style = "btn") =>
  `<a class="${style}" href="${url}">${text}<span aria-hidden="true">${url.startsWith("/") ? "→" : "↗"}</span></a>`;
const mail = (topic, label = "メールで相談する") =>
  link(
    "mailto:" + email + "?subject=" + encodeURIComponent("【CONNECT】" + topic),
    label,
  );
const apply = link(SITE.googleFormUrlDirect, "参加フォームを開く");
const activities = [
  [
    "キャリア講座",
    "就職活動の進め方や仕事の選び方を、人事経験者や社会人から学びます。",
    "/students",
  ],
  [
    "企業との交流",
    "企業の方から事業や一日の働き方を聞き、興味のある職種について質問する機会をつくります。",
    "/business",
  ],
  [
    "学生同士の学び合い",
    "講座や定例ミーティングで得た気づきを仲間と共有し、次に学びたいことを考えます。",
    "/join",
  ],
];
const topics = [
  [
    "インターン・案件掲載",
    "学生向けに募集情報を掲載したい企業の方は、仕事内容、期間、勤務地、報酬など、決まっている条件をお知らせください。",
  ],
  [
    "イベント・講義での協業",
    "学生向けのイベントや講義を一緒に企画しませんか。対象やテーマを伺い、プログラムや当日の役割分担を相談します。",
  ],
  [
    "学生人材の受け入れ・紹介の相談",
    "学生に任せたい仕事や受け入れ体制をお聞かせください。紹介をご希望の場合も、対応できる範囲を個別に確認します。",
  ],
  [
    "講義・登壇（CONNECT EXPOなど）",
    "社員や人事の方が仕事やキャリアを学生に語る個別講義や、複数の企業が仕事やインターンを紹介する合同イベント「CONNECT EXPO」への登壇についてご相談いただけます。",
  ],
];
const members = [
  [
    "市原 楓真",
    "代表",
    "運営全体を統括し、企業との商談や連携企画、収支の管理を担当しています。",
  ],
  [
    "多田 稜平",
    "副代表",
    "マーケティングと学生募集を担当し、InstagramやTikTokで活動を発信しています。",
  ],
  [
    "小林 仁",
    "副代表",
    "講座の企画・運営を担当し、講師や登壇企業と内容を調整しています。",
  ],
  [
    "山田 寛",
    "メンター・アドバイザー",
    "企業との商談や対外連絡の進め方、コミュニティの運営について助言しています。",
  ],
];
const rows = (items) =>
  items
    .map(
      ([title, body, url], i) =>
        `<article><small>0${i + 1}</small><h2>${title}</h2><div><p>${body}</p>${url ? link(url, "詳しく見る", "inline") : mail(title, "この内容でメールを作成")}</div></article>`,
    )
    .join("");
const intro =
  "CONNECTは、大学1・2年生を中心に、キャリア講座や企業との交流を通じて仕事を学ぶ学生コミュニティです。";
const address = `<p>メールアプリが開かない場合は、こちらの宛先にお送りください。<br><strong>${email}</strong></p>`;
const pages = {
  "": [
    "Student Community",
    "学生と企業を、<br>仕事でつなぐ<span>。</span>",
    intro,
    link("/business", "企業の方へ") +
      link("/students", "学生の方へ", "btn outline"),
    '<small>Activities</small><h2 class="section">CONNECTの活動</h2>' +
      rows(activities),
  ],
  business: [
    "For Business",
    "企業の方へ",
    "学生に仕事の魅力を伝えたい、インターンを受け入れたい。企画が決まる前から、会社名・お名前・ご希望の時期を添えてご相談ください。",
    link("/contact", "お問い合わせ"),
    rows(topics) + address,
  ],
  students: [
    "For Students",
    "学生の方へ",
    "興味のある仕事を見つけたら、働く人に話を聞き、仲間と学びながら将来の働き方を考えられます。大学1・2年生を中心に活動しています。",
    link("/join", "参加方法を見る") +
      link("/projects", "掲載状況を見る", "btn outline"),
    rows([
      [
        "講座で学ぶ",
        "就職活動の進め方を知り、自分が関心を持つ仕事やその理由を整理します。",
        "/join",
      ],
      [
        "社会人に質問する",
        "一日の過ごし方や入社前後の印象の違いを聞いて、働く姿を具体的に思い描きます。",
        "/join",
      ],
      [
        "仲間と振り返る",
        "講座で気になったことを仲間と共有し、次に調べたい業界や職種を考えます。",
        "/join",
      ],
    ]),
  ],
  about: [
    "About",
    "CONNECTについて",
    intro,
    link("/business", "企業との取り組み"),
    rows([
      [
        "活動の目的",
        "学生が早い時期から社会人と話し、実際の業務を経験して、自分に合う仕事を考える機会をつくります。",
        "/students",
      ],
      [
        "運営体制",
        "企業との企画を進める企業連携、学生の学びを支える登壇・講義、活動を発信するマーケティングの3部門で運営しています。",
        "/members",
      ],
    ]),
  ],
  members: [
    "Our Team",
    "メンバー紹介",
    "CONNECTの運営を担うメンバーと、それぞれの担当をご紹介します。",
    link("/about", "CONNECTについて"),
    members
      .map(
        ([name, role, text], i) =>
          `<article><small>0${i + 1}</small><h2>${name}</h2><div><b>${role}</b><p>${text}</p></div></article>`,
      )
      .join("") + link("/contact", "運営へのお問い合わせ"),
  ],
  projects: [
    "Projects",
    "インターン・案件",
    "現在、掲載中のインターン・案件はありません。",
    link("/students", "学生向けの活動を見る"),
    "<h2>掲載をご希望の企業の方へ</h2><p>仕事内容や受け入れ時期など、決まっている内容からご相談ください。</p>" +
      mail("インターン・案件掲載", "掲載について相談する") +
      address,
  ],
  join: [
    "Join",
    "CONNECTに参加する",
    "Googleフォームに必要事項を入力し、内容を確認して送信してください。参加前のご質問もメールで受け付けています。",
    apply,
    link("/privacy", "個人情報の取り扱い", "inline") +
      mail("参加について", "参加前に質問する"),
  ],
  contact: [
    "Contact",
    "お問い合わせ",
    "会社名・お名前・ご相談内容を、わかる範囲でお書きください。学生の方はお名前とご質問をお送りください。",
    mail("お問い合わせ", "メールを作成する"),
    address + link("/join", "学生の参加申し込み", "inline"),
  ],
  privacy: [
    "Privacy Policy",
    "プライバシーポリシー",
    SITE.orgName +
      "（以下「当団体」）は、本サイトを通じて取得する個人情報の取り扱いについて、以下のとおりプライバシーポリシーを定めます。",
    "",
    `<h2>取得する情報</h2><p>お問い合わせメールおよび参加申し込みフォームを通じて、お名前・メールアドレス・その他ご入力いただいた情報を取得します。</p><h2>利用目的</h2><p>お問い合わせへの回答、コミュニティ活動のご案内、参加申し込みの手続きのために利用します。</p><h2>第三者提供</h2><p>法令に基づく場合を除き、ご本人の同意なく取得した情報を第三者へ提供することはありません。</p>${mail("個人情報の取り扱い", "個人情報に関するお問い合わせ")}`,
  ],
  404: [
    "404",
    "ページが見つかりません",
    "URLをご確認ください。",
    link("/", "トップへ戻る"),
    "",
  ],
};
const brand =
  '<a class="brand" href="/">CONNECT<svg aria-hidden="true" width="44" height="20" viewBox="0 0 52 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/><path opacity=".7" d="m23 6 6 6-6 6"/><path opacity=".4" d="m37 6 6 6-6 6"/></svg></a>';
import { rmSync } from "node:fs";
rmSync("dist/interviews.html", { force: true });
mkdirSync("dist", { recursive: true });
for (const file of ["index.css", "bridge.svg"])
  copyFileSync("src/" + file, "dist/" + file);
for (const [key, [en, title, description, actions, content]] of Object.entries(
  pages,
)) {
  const nav = [
    "about",
    "members",
    "business",
    "students",
    "projects",
    "contact",
  ]
    .map(
      (k) =>
        `<a href="/${k}" ${key === k ? 'aria-current="page"' : ""}>${pages[k][1]}</a>`,
    )
    .join("");
  writeFileSync(
    "dist/" + (key || "index") + ".html",
    `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${key ? title + " | " : ""}${SITE.orgName}</title><meta name="description" content="${description}"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700&amp;family=Noto+Sans+JP:wght@400;700&amp;display=swap"><link rel="stylesheet" href="/index.css">
 <header>${brand}<nav>${nav}</nav><details><summary>メニュー</summary><nav>${nav}</nav></details></header>
 <main><div class="hero ${key ? "" : "home"}"><div><small>${en}</small><h1>${title}</h1><p>${description}</p><div class="actions">${actions}</div></div>${key ? "" : '<img src="/bridge.svg" alt="" width="600" height="520">'}</div>
 <div class="body">${content}</div></main>
 <footer>${brand}<div>${nav}<a href="/join">参加方法</a><a href="/privacy">プライバシーポリシー</a></div><div>${SITE.sns.map((s) => link(s.href, s.name, "social")).join("")}</div></footer></html>`,
  );
}
if (process.argv.includes("--serve")) {
  createServer((req, res) => {
    const path = req.url.split("?")[0].slice(1).replace(/\/$/, "");
    if (path === "interviews") {
      res.writeHead(308, { Location: "/about" });
      return res.end();
    }
    const asset = ["index.css", "bridge.svg"].includes(path);
    const valid = Object.hasOwn(pages, path) && path !== "404";
    res.writeHead(valid || asset ? 200 : 404, {
      "Content-Type": asset
        ? path.endsWith("css")
          ? "text/css"
          : "image/svg+xml"
        : "text/html; charset=utf-8",
    });
    res.end(
      readFileSync(
        "dist/" +
          (asset ? path : valid ? (path || "index") + ".html" : "404.html"),
      ),
    );
  }).listen(4173, "127.0.0.1", () => console.log("http://127.0.0.1:4173"));
}
