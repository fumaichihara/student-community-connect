import { mkdirSync, writeFileSync, readFileSync, copyFileSync } from "node:fs";
import { createServer } from "node:http";
import { SITE } from "./src/data/site.js";
import { projects } from "./src/data/projects.js";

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
    "企業インタビュー",
    "学生が経営者や働く人に、仕事の進め方やキャリアの選び方を聞く企画です。",
    "/interviews",
  ],
  [
    "インターン・案件",
    "営業やSNS運用など、学生が企業の仕事に取り組むプロジェクトの掲載例を紹介します。",
    "/projects",
  ],
  [
    "学生同士の学び合い",
    "講座や定例ミーティングで仕事の基礎を学び、実践で得た気づきを仲間と共有します。",
    "/students",
  ],
];
const topics = [
  [
    "取材・採用広報",
    "学生に伝えたい事業や職種、取材候補の方をお知らせください。学生が日々の仕事をイメージできる質問を一緒に考えます。",
  ],
  [
    "インターン・案件の掲載",
    "学生に任せたい業務、期間、働く場所、報酬など、決まっている条件から掲載内容をご相談いただけます。",
  ],
  [
    "イベント・講座の協業",
    "社員と学生の座談会や仕事を体験する講座など、テーマや開催時期に合わせて企画を考えます。",
  ],
  [
    "学生人材の受け入れ",
    "どんな学生と出会いたいか、どのような役割を期待しているかをお聞かせください。学生との接点のつくり方をご相談いただけます。",
  ],
];
const rows = (items) =>
  items
    .map(
      ([title, body, url], i) =>
        `<article><small>0${i + 1}</small><h2>${title}</h2><div><p>${body}</p>${url ? link(url, "詳しく見る", "inline") : mail(title, title + "について相談")}</div></article>`,
    )
    .join("");
const intro =
  "CONNECTは、大学1・2年生を中心に、企業への取材やインターンを通じて仕事を学ぶ学生コミュニティです。";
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
    "興味のある仕事を見つけたら、働く人に話を聞き、仲間と学びながら実務に挑戦できます。大学1・2年生を中心に活動しています。",
    link("/join", "参加方法を見る") +
      link("/projects", "掲載例を見る", "btn outline"),
    rows([
      activities[0],
      activities[1],
      [
        "仲間と振り返る",
        "たとえば営業なら、提案のどこに相手が関心を持ったかを共有し、次の商談で試すことを考えます。",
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
        "/contact",
      ],
    ]),
  ],
  interviews: [
    "Interviews",
    "企業インタビュー企画",
    "学生が経営者や社員の方に、入社のきっかけや日々の判断について聞く企画です。",
    mail("企業インタビュー", "取材について相談する"),
    rows([
      [
        "仕事を知る",
        "「昨日はどんな一日でしたか」「お客様からよく受ける相談は何ですか」。具体的な場面から仕事内容を掘り下げます。",
        "/students",
      ],
      [
        "取材をご希望の企業へ",
        "学生に伝えたいテーマとお話しいただける方、公開できる範囲をお知らせください。",
        "/business",
      ],
    ]),
  ],
  projects: [
    "Projects",
    "掲載インターン・案件",
    "以下は過去の掲載例です。期間や勤務形態は掲載時の情報です。現在の募集状況は案件ごとにメールでご確認ください。",
    "",
    projects
      .map(
        (p) =>
          `<section><small>掲載例　/　${p.jobType}</small><h2>${p.company}</h2><b>${p.duration}　${p.workStyle}　${p.location}</b><p>${p.summary}</p><details><summary>業務内容と対象者を見る</summary><ul>${p.details.tasks.map((t) => "<li>" + t + "</li>").join("")}</ul>対象者　${p.details.idealCandidate.join("、")}</details>${mail(p.company + " " + p.jobType + "の募集状況", "募集状況を確認する")}</section>`,
      )
      .join("") + address,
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
const brand = '<a class="brand" href="/"><i></i>CONNECT</a>';
mkdirSync("dist", { recursive: true });
for (const file of ["index.css", "bridge.svg"])
  copyFileSync("src/" + file, "dist/" + file);
for (const [key, [en, title, description, actions, content]] of Object.entries(
  pages,
)) {
  const nav = ["about", "business", "students", "projects", "contact"]
    .map(
      (k) =>
        `<a href="/${k}" ${key === k ? 'aria-current="page"' : ""}>${pages[k][1]}</a>`,
    )
    .join("");
  writeFileSync(
    "dist/" + (key || "index") + ".html",
    `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${key ? title + " | " : ""}${SITE.orgName}</title><meta name="description" content="${description}"><link rel="stylesheet" href="/index.css">
 <header>${brand}<nav>${nav}</nav><details><summary>メニュー</summary><nav>${nav}</nav></details></header>
 <main><div class="hero ${key ? "" : "home"}"><div><small>${en}</small><h1>${title}</h1><p>${description}</p><div class="actions">${actions}</div></div>${key ? "" : '<img src="/bridge.svg" alt="" width="600" height="520">'}</div>
 <div class="body">${content}</div></main>
 <footer>${brand}<div>${nav}<a href="/interviews">企業インタビュー</a><a href="/join">参加方法</a><a href="/privacy">プライバシーポリシー</a></div><div>${SITE.sns.map((s) => link(s.href, s.name, "social")).join("")}</div></footer></html>`,
  );
}
if (process.argv.includes("--serve")) {
  createServer((req, res) => {
    const path = req.url.split("?")[0].slice(1).replace(/\/$/, "");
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
