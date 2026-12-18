/**
 * Maayan Study Hub — Secure Feedback Bridge (Google Apps Script)
 *
 * Security:
 * - The password (FEEDBACK_PIN) is stored ONLY in Apps Script -> Project Settings -> Script Properties.
 * - Never put the password in the frontend code or GitHub repository.
 *
 * Pre-configured for:
 * - Drive Folder: Maayan Study Hub - Feedback
 * - Google Sheet: פידבקים — האטלס של מעיין
 */

const FOLDER_ID = '1bJHNOO3bc_i-oYtS9C2yQl8phZK6U4hC';
const SHEET_ID = '1o7PkEpabRLjqTSYOYEBXsz1IQNkKGAnM_uPR9_MikZU';
const NOTIFY_EMAIL = '18noam.photos@gmail.com';
const MAX_IMAGES = 3;

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function getConfiguredPin() {
  return (PropertiesService.getScriptProperties().getProperty('FEEDBACK_PIN') || '').trim();
}

function doGet() {
  return jsonResponse({
    ok: true,
    service: 'maayan-study-hub-feedback-bridge',
    pinConfigured: getConfiguredPin().length > 0,
  });
}

function doPost(e) {
  try {
    const configuredPin = getConfiguredPin();
    if (!configuredPin) {
      return jsonResponse({
        ok: false,
        error: 'הסיסמה עדיין לא הוגדרה בשרת (Script Properties -> FEEDBACK_PIN).',
      });
    }

    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(rawBody);
    const providedPin = String(data.pin || '').trim();

    if (!providedPin || providedPin !== configuredPin) {
      return jsonResponse({
        ok: false,
        code: 'INVALID_PIN',
        error: 'הסיסמה שגויה — נסי שוב.',
      });
    }

    // Action 1: PIN verification only
    if (data.action === 'verify') {
      return jsonResponse({ ok: true, verified: true });
    }

    // Action 2: Submit feedback (+ optional screenshots)
    const message = String(data.message || '').trim();
    if (!message) {
      return jsonResponse({
        ok: false,
        error: 'נא לכתוב הודעה לפני השליחה.',
      });
    }

    const now = new Date();
    const tz = 'Asia/Jerusalem';
    const formattedDate = Utilities.formatDate(now, tz, 'dd/MM/yyyy HH:mm');
    const feedbackId = 'FB-' + Utilities.formatDate(now, tz, 'yyyyMMdd-HHmmss');

    const folder = DriveApp.getFolderById(FOLDER_ID);
    const screenshotUrls = [];
    const images = Array.isArray(data.images) ? data.images.slice(0, MAX_IMAGES) : [];

    images.forEach(function (img, idx) {
      if (!img || !img.base64) return;
      const mimeType = String(img.mimeType || 'image/jpeg');
      const ext = mimeType.indexOf('png') >= 0 ? 'png' : 'jpg';
      const fileName = feedbackId + '_img' + (idx + 1) + '.' + ext;
      const bytes = Utilities.base64Decode(String(img.base64));
      const blob = Utilities.newBlob(bytes, mimeType, fileName);
      const file = folder.createFile(blob);
      screenshotUrls.push(file.getUrl());
    });

    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sheet = ss.getSheets()[0];
    sheet.appendRow([
      feedbackId,
      formattedDate,
      String(data.subject || 'היסטוריה'),
      String(data.topic || ''),
      String(data.screen || ''),
      String(data.category || 'רעיון לשיפור'),
      message,
      screenshotUrls.join('\n'),
      String(data.device || ''),
      'חדש',
      '',
    ]);

    // Instant Email Push Notification
    try {
      const emailSubject =
        '[פידבק ממעיין] ' + String(data.category || 'הערה חדשה') + ' — ' + String(data.screen || '');
      const emailBody = [
        'התקבל פידבק חדש ממעיין באתר הלימוד!',
        '',
        'מזהה: ' + feedbackId,
        'תאריך: ' + formattedDate,
        'מקצוע / נושא: ' + String(data.subject || '') + ' — ' + String(data.topic || ''),
        'מסך באתר: ' + String(data.screen || ''),
        'קטגוריה: ' + String(data.category || ''),
        'מכשיר: ' + String(data.device || ''),
        '',
        'ההודעה של מעיין:',
        message,
        '',
        screenshotUrls.length > 0
          ? 'צילומי מסך:\n' + screenshotUrls.join('\n')
          : 'צילומי מסך: לא צורפו',
        '',
        'קישור לגיליון הפידבקים:',
        'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit',
      ].join('\n');

      MailApp.sendEmail(NOTIFY_EMAIL, emailSubject, emailBody);
    } catch (mailErr) {
      // Do not fail feedback save if email quota/permission hiccups
      console.error('Email notify failed:', mailErr);
    }

    return jsonResponse({
      ok: true,
      id: feedbackId,
      screenshotsSaved: screenshotUrls.length,
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: 'שגיאה בשמירת הפידבק: ' + String(err),
    });
  }
}
