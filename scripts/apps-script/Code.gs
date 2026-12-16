/**
 * Google Apps Script Web App that exposes Google Translate (LanguageApp) to scripts/translate.js.
 * This file is a COPY of the deployed script, kept for the report. The deployed URL is secret:
 * it lives only in your local .env (APPS_SCRIPT_URL), never in the repo or in CI.
 *
 * Deploy:
 *   1. https://script.google.com → New project → paste this file as Code.gs → Save.
 *   2. (Optional) Project Settings → Script properties → add TOKEN = <any random string>,
 *      and put the same value in .env as APPS_SCRIPT_TOKEN.
 *   3. Deploy → New deployment → type "Web app" → Execute as: Me → Who has access: Anyone → Deploy.
 *   4. Authorize, then copy the Web App URL (ends in /exec) into .env as APPS_SCRIPT_URL.
 *   After editing this file: Deploy → Manage deployments → Edit → Version: New version.
 *
 * Request (POST, body = JSON):
 *   { "source": "vi", "target": "lo", "texts": ["..."], "html": true, "token": "..." }
 * Response:
 *   { "ok": true, "translations": ["..."] }   or   { "ok": false, "error": "..." }
 */

var ALLOWED = ['vi', 'en', 'km', 'lo', 'uk'];
var MAX_TEXTS = 100;

function doPost(e) {
  try {
    var req = JSON.parse(e.postData.contents);

    var secret = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (secret && req.token !== secret) return json_({ ok: false, error: 'unauthorized' });

    var source = req.source || 'vi';
    var target = req.target;
    if (ALLOWED.indexOf(source) < 0 || ALLOWED.indexOf(target) < 0) {
      return json_({ ok: false, error: 'unsupported language pair ' + source + '→' + target });
    }
    var texts = req.texts || [];
    if (!Array.isArray(texts) || texts.length > MAX_TEXTS) {
      return json_({ ok: false, error: 'texts must be an array of at most ' + MAX_TEXTS });
    }

    var options = req.html ? { contentType: 'html' } : {};
    var translations = texts.map(function (t) {
      if (!t || !String(t).trim()) return t;
      return LanguageApp.translate(String(t), source, target, options);
    });
    return json_({ ok: true, translations: translations });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/** Health check: open the /exec URL in a browser to confirm the deployment works. */
function doGet() {
  return json_({ ok: true, service: 'i18n-translate', languages: ALLOWED });
}

/** Run from the editor once to grant the LanguageApp permission and test it. */
function testTranslate() {
  Logger.log(LanguageApp.translate('Xin chào, tôi là sinh viên khoa học máy tính', 'vi', 'lo'));
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
