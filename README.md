# אמא חזקה 💪

אפליקציית web לאייפון למעקב אחרי אימונים בחדר כושר: תרגילים, סטים, חזרות ומשקלים, עם שיאים, היסטוריה וגרפים.

- **מוצר:** כל ההחלטות ב-[`PRODUCT.md`](PRODUCT.md)
- **עיצוב:** מערכת העיצוב ב-[`DESIGN.md`](DESIGN.md)
- **הנחיות ל-Claude:** [`CLAUDE.md`](CLAUDE.md)

## איך זה בנוי

- **האפליקציה:** React + TypeScript + Vite, כ-PWA (מתקינים למסך הבית, עובדת גם בלי אינטרנט).
- **הנתונים:** נשמרים בטלפון (IndexedDB).
- **גיבוי:** כל שינוי נשלח אוטומטית ל-Cloudflare Worker ונשמר ב-KV, לפי קוד שחזור בן 12 תווים. אין חשבונות ואין התחברות.
- **אחסון:** Cloudflare Workers מגיש את האפליקציה ואת ה-API של הגיבוי (`worker/index.ts`, `wrangler.jsonc`).

## חיבור ל-Cloudflare (פעם אחת)

1. ב-[dash.cloudflare.com](https://dash.cloudflare.com): **Workers & Pages** ← **Create** ← **Import a repository**.
2. מחברים את GitHub ובוחרים את הריפו `gym_app`.
3. פקודת הפריסה: `npx wrangler deploy` (הבנייה רצה ממנה אוטומטית, דרך `build` ב-`wrangler.jsonc`). השם בקובץ הוא `gym-app`, וחייב להיות זהה לשם ב-Cloudflare.
4. **Save and Deploy**. אחרי כדקה מופיעה כתובת בסגנון `https://gym-app.<שם-החשבון>.workers.dev`.

מאותו רגע, כל push ל-`main` מתעדכן אוטומטית, ולענפים אחרים Cloudflare יוצר כתובת תצוגה מקדימה. את אחסון הגיבוי (KV) Wrangler יוצר בעצמו בפריסה הראשונה.

## התקנה באייפון

1. פותחים את הכתובת **בספארי**.
2. לוחצים על כפתור השיתוף ← **הוספה למסך הבית**.
3. מהרגע הזה פותחים רק מהאייקון. באייפון, מה שנרשם בספארי לא עובר לאפליקציה שבמסך הבית.

## פיתוח

```bash
npm install
npm run dev          # http://localhost:5173 (בלי גיבוי)
npm run preview      # בנייה + Worker מקומי עם גיבוי, http://localhost:8787
npm run typecheck
```

נתוני דוגמה לבדיקת עיצוב, רק בשרת הפיתוח: `http://localhost:5173/?demo=active` או `?demo=idle`. הם נשמרים בזיכרון בלבד ולא נוגעים בנתונים אמיתיים.

## כלי עיצוב ל-Claude Code

הכלים מותקנים בתוך הריפו, ולכן כל סשן של Claude Code (מכל מכשיר) טוען אותם אוטומטית:

- `.claude/skills/impeccable`: [Impeccable](https://github.com/pbakaus/impeccable), עם בדיקת עיצוב אוטומטית (hooks ב-`.claude/settings.json`). הטלמטריה כבויה ב-`.impeccable/config.json`.
- שאר הסקילים ב-`.claude/skills/`: [הסקילים של Emil Kowalski](https://github.com/emilkowalski/skills), נעולים ב-`skills-lock.json`.
