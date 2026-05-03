import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";

const DATA_DIR = path.join(process.cwd(), "data");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

let dbInstance: Database.Database | null = null;

export function getDb(): Database.Database {
  if (dbInstance) return dbInstance;
  ensureDataDir();
  const dbPath = path.join(DATA_DIR, "kud.db");
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  seedIfEmpty(db);
  dbInstance = db;
  return db;
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','moderator')),
      points INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS lemmas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS definitions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lemma_id INTEGER NOT NULL REFERENCES lemmas(id) ON DELETE CASCADE,
      author_id INTEGER NOT NULL REFERENCES users(id),
      body TEXT NOT NULL,
      cultural_context TEXT,
      image_url TEXT,
      speech_styles TEXT NOT NULL DEFAULT '[]',
      platforms TEXT NOT NULL DEFAULT '[]',
      generations TEXT NOT NULL DEFAULT '[]',
      categories TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','published')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS examples (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      definition_id INTEGER NOT NULL REFERENCES definitions(id) ON DELETE CASCADE,
      body TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS votes (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      definition_id INTEGER NOT NULL REFERENCES definitions(id) ON DELETE CASCADE,
      value INTEGER NOT NULL CHECK(value IN (-1, 1)),
      PRIMARY KEY (user_id, definition_id)
    );

    CREATE TABLE IF NOT EXISTS discussions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lemma_id INTEGER NOT NULL REFERENCES lemmas(id) ON DELETE CASCADE,
      definition_id INTEGER REFERENCES definitions(id) ON DELETE CASCADE,
      parent_id INTEGER REFERENCES discussions(id) ON DELETE CASCADE,
      author_id INTEGER NOT NULL REFERENCES users(id),
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS meme_timeline (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lemma_id INTEGER NOT NULL REFERENCES lemmas(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      body TEXT NOT NULL,
      occurred_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS related_words (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lemma_id INTEGER NOT NULL REFERENCES lemmas(id) ON DELETE CASCADE,
      related_slug TEXT NOT NULL,
      related_title TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      target_type TEXT NOT NULL CHECK(target_type IN ('definition','discussion')),
      target_id INTEGER NOT NULL,
      reporter_id INTEGER NOT NULL REFERENCES users(id),
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','resolved')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS definition_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      definition_id INTEGER NOT NULL REFERENCES definitions(id) ON DELETE CASCADE,
      editor_id INTEGER NOT NULL REFERENCES users(id),
      action TEXT NOT NULL,
      detail TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS word_of_day (
      day TEXT PRIMARY KEY,
      lemma_id INTEGER NOT NULL REFERENCES lemmas(id)
    );

    CREATE INDEX IF NOT EXISTS idx_definitions_lemma ON definitions(lemma_id);
    CREATE INDEX IF NOT EXISTS idx_definitions_status ON definitions(status);
    CREATE INDEX IF NOT EXISTS idx_discussions_lemma ON discussions(lemma_id);
    CREATE INDEX IF NOT EXISTS idx_discussions_created ON discussions(created_at);
  `);
}

function seedIfEmpty(db: Database.Database) {
  const count = db.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number };
  if (count.c > 0) return;

  const hash = bcrypt.hashSync("demo1234", 10);
  const insertUser = db.prepare(
    `INSERT INTO users (username, password_hash, display_name, role, points) VALUES (?, ?, ?, ?, ?)`
  );
  const mod = insertUser.run("moderator", hash, "관리자", "moderator", 5000);
  const user = insertUser.run("demo", hash, "데모유저", "user", 120);

  const insertLemma = db.prepare(`INSERT INTO lemmas (slug, title) VALUES (?, ?)`);
  const l1 = insertLemma.run("갓생", "갓생");
  const l2 = insertLemma.run("TMI", "TMI");
  const l3 = insertLemma.run("존맛", "존맛");

  const insertDef = db.prepare(`
    INSERT INTO definitions (
      lemma_id, author_id, body, cultural_context, image_url,
      speech_styles, platforms, generations, categories, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')
  `);

  insertDef.run(
    Number(l1.lastInsertRowid),
    Number(user.lastInsertRowid),
    "완벽하게 살아가려는 삶, 또는 그런 사람을 가볍게 부르는 말.",
    "2020년대 초반 SNS에서 ‘○○ 갓생’처럼 쓰이며 밈처럼 확산했습니다.",
    null,
    JSON.stringify(["커뮤체"]),
    JSON.stringify(["인스타그램", "X(트위터)"]),
    JSON.stringify(["20대"]),
    JSON.stringify(["sns", "meme"])
  );
  const d1Id = (db.prepare("SELECT last_insert_rowid() as id").get() as { id: number }).id;

  insertDef.run(
    Number(l2.lastInsertRowid),
    Number(mod.lastInsertRowid),
    "Too Much Information. 불필요하게 디테일한 이야기.",
    "영어권 밈에서 한국 온라인 커뮤니티로 자연스럽게 유입되었습니다.",
    null,
    JSON.stringify(["급식체"]),
    JSON.stringify(["디시인사이드", "기타"]),
    JSON.stringify(["10대", "20대"]),
    JSON.stringify(["community", "sns"])
  );
  const d2Id = (db.prepare("SELECT last_insert_rowid() as id").get() as { id: number }).id;

  insertDef.run(
    Number(l3.lastInsertRowid),
    Number(user.lastInsertRowid),
    "매우 맛있다는 뜻. ‘존나 맛있다’의 준말·완화.",
    "치킨·배달 음식 리뷰 유튜브와 숏폼에서 두드러지게 쓰입니다.",
    null,
    JSON.stringify(["디시체"]),
    JSON.stringify(["유튜브", "틱톡"]),
    JSON.stringify(["전 연령"]),
    JSON.stringify(["broadcast", "meme"])
  );
  const d3Id = (db.prepare("SELECT last_insert_rowid() as id").get() as { id: number }).id;

  db.prepare(
    `INSERT INTO examples (definition_id, body, sort_order) VALUES (?, ?, 0)`
  ).run(d1Id, "오늘도 갓생 살았다 ㅋㅋ");
  db.prepare(
    `INSERT INTO examples (definition_id, body, sort_order) VALUES (?, ?, 0)`
  ).run(d2Id, "그 얘기 TMI야…");
  db.prepare(
    `INSERT INTO examples (definition_id, body, sort_order) VALUES (?, ?, 0)`
  ).run(d3Id, "이거 진짜 존맛 탱이야");

  db.prepare(`INSERT INTO votes (user_id, definition_id, value) VALUES (?, ?, 1)`).run(
    Number(mod.lastInsertRowid),
    d1Id
  );
  db.prepare(`INSERT INTO votes (user_id, definition_id, value) VALUES (?, ?, 1)`).run(
    Number(user.lastInsertRowid),
    d2Id
  );

  db.prepare(
    `INSERT INTO meme_timeline (lemma_id, label, body, occurred_at) VALUES (?, ?, ?, ?)`
  ).run(
    Number(l1.lastInsertRowid),
    "유행 시작",
    "인스타 스토리·릴스에서 ‘갓생 인증’ 밈으로 확산",
    "2022-01-15"
  );
  db.prepare(
    `INSERT INTO meme_timeline (lemma_id, label, body, occurred_at) VALUES (?, ?, ?, ?)`
  ).run(
    Number(l1.lastInsertRowid),
    "변형",
    "‘갓생 종료’ 등 반어법 사용 증가",
    "2023-06-01"
  );

  db.prepare(
    `INSERT INTO related_words (lemma_id, related_slug, related_title) VALUES (?, ?, ?)`
  ).run(Number(l1.lastInsertRowid), "TMI", "TMI");
  db.prepare(
    `INSERT INTO related_words (lemma_id, related_slug, related_title) VALUES (?, ?, ?)`
  ).run(Number(l1.lastInsertRowid), "존맛", "존맛");

  const today = new Date().toISOString().slice(0, 10);
  db.prepare(`INSERT OR REPLACE INTO word_of_day (day, lemma_id) VALUES (?, ?)`).run(
    today,
    Number(l1.lastInsertRowid)
  );

  db.prepare(
    `INSERT INTO discussions (lemma_id, definition_id, parent_id, author_id, body) VALUES (?, ?, NULL, ?, ?)`
  ).run(Number(l1.lastInsertRowid), d1Id, Number(user.lastInsertRowid), "‘갓생’이 긍정만은 아닌 것 같아요. 품위 패러디로도 쓰이죠.");
}
