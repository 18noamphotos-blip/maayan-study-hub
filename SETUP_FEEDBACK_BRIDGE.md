# הגדרת כפתור הפידבק המאובטח של מעיין (2 דקות — חד-פעמי)

הסיסמה **אינה נשמרת בקוד האתר או ב-GitHub** — היא נשמרת רק בשרת של Google Apps Script (בחשבון `18noam.photos@gmail.com`).

## שלב 1: יצירת ה-Google Apps Script
1. היכנס ל-https://script.google.com מחשבון **`18noam.photos@gmail.com`**.
2. לחץ **New project** ותן לו שם: `Maayan Feedback Bridge`.
3. מחק את הקוד הקיים והדבק את כל התוכן של הקובץ `scripts/feedback-bridge.gs` (המזהים של התיקייה והגיליון כבר מוטמעים בו!).
4. לחץ **שמירה (Ctrl+S)**.

## שלב 2: הגדרת הסיסמה הסודית (ללא חשיפה בקוד)
1. בתפריט השמאלי לחץ על גלגל השיניים (**Project Settings**).
2. גלול ל-**Script Properties** → לחץ **Add script property**:
   - **Property:** `FEEDBACK_PIN`
   - **Value:** הסיסמה שבחרת עבור מעיין (למשל קוד של 4–6 ספרות או מילה קצרה).
3. לחץ **Save script properties**.

## שלב 3: פריסה כ-Web App
1. לחץ למעלה **Deploy → New deployment**.
2. בסוג (Select type) בחר **Web app**:
   - **Execute as:** `Me (18noam.photos@gmail.com)`
   - **Who has access:** `Anyone` *(אל דאגה — כל בקשה נדחית אוטומטית בלי `FEEDBACK_PIN` הנכון!)*
3. לחץ **Deploy**, אשר הרשאות (אם מופיע "Google hasn't verified this app" → לחץ **Advanced → Go to Maayan Feedback Bridge**).
4. העתק את הכתובת שנוצרה (מסתיימת ב-`/exec`).

## שלב 4: חיבור לאתר ב-GitHub Secrets
1. היכנס ל-https://github.com/18noamphotos-blip/maayan-study-hub/settings/secrets/actions.
2. לחץ **New repository secret**:
   - **Name:** `FEEDBACK_BRIDGE_URL`
   - **Value:** הכתובת שהעתקת בשלב 3.
3. הרץ מחדש את ה-workflow ב-Actions (או דחוף שינוי) — והכפתור פעיל אצל מעיין בכל מכשיר!

---

## שחזור גרסה קודמת (Rollback) בלחיצה אחת
בכל שלב שתרצה להחזיר את האתר לגרסה קודמת:
1. היכנס ל-https://github.com/18noamphotos-blip/maayan-study-hub/actions/workflows/rollback.yml
2. לחץ **Run workflow**, בחר את תגית הגיבוי (למשל `v1.0-before-feedback`), ולחץ **Run workflow**.
3. תוך כ-35 שניות האתר חוזר לגרסה הקודמת!
