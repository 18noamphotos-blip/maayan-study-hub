import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  MessageSquarePlus,
  Send,
  Trash2,
  X,
} from 'lucide-react';

interface FeedbackWidgetProps {
  subjectName: string;
  topicTitle: string;
  screenLabel: string;
}

interface AttachedImage {
  id: string;
  name: string;
  previewUrl: string;
  base64: string;
  mimeType: string;
}

const PIN_STORAGE_KEY = 'maayan_study_feedback_pin_v1';
const BRIDGE_URL_STORAGE_KEY = 'maayan_study_feedback_bridge_url_v1';
const MAX_IMAGES = 3;

const CATEGORIES = [
  { id: 'רעיון לשיפור', label: '💡 רעיון לשיפור' },
  { id: 'טעות בחומר / שאלה', label: '✏️ טעות בחומר / שאלה' },
  { id: 'בעיה בתצוגה / טכני', label: '📱 בעיה בתצוגה' },
  { id: 'אהבתי / כללי', label: '⭐ אהבתי / כללי' },
];

function detectDeviceLabel(): string {
  const ua = navigator.userAgent || '';
  const w = window.innerWidth;
  if (/iPad|Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return `iPad (${w}px)`;
  if (/iPhone/i.test(ua)) return `iPhone (${w}px)`;
  if (/Android/i.test(ua)) return `Android (${w}px)`;
  return `Desktop (${w}px)`;
}

/**
 * Compresses large phone/iPad screenshots on-device so uploads are fast and reliable.
 */
async function compressImageFile(file: File): Promise<AttachedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('לא הצלחתי לקרוא את התמונה.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('הקובץ שנבחר אינו תמונה תקינה.'));
      img.onload = () => {
        const maxDim = 1500;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('שגיאה בעיבוד התמונה.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
        const base64 = compressedDataUrl.split(',')[1] || '';
        resolve({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          previewUrl: compressedDataUrl,
          base64,
          mimeType: 'image/jpeg',
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const FeedbackWidget: React.FC<FeedbackWidgetProps> = ({
  subjectName,
  topicTitle,
  screenLabel,
}) => {
  const envBridgeUrl = (import.meta.env.VITE_FEEDBACK_BRIDGE_URL as string | undefined)?.trim() || '';

  const [customBridgeUrl, setCustomBridgeUrl] = useState<string>(() => {
    try {
      return localStorage.getItem(BRIDGE_URL_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const activeBridgeUrl = envBridgeUrl || customBridgeUrl.trim();

  const [isOpen, setIsOpen] = useState(false);
  const [savedPin, setSavedPin] = useState<string>(() => {
    try {
      return localStorage.getItem(PIN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [rememberPin, setRememberPin] = useState(true);
  const [unlockedPin, setUnlockedPin] = useState<string>(() => {
    try {
      return localStorage.getItem(PIN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [message, setMessage] = useState('');
  const [images, setImages] = useState<AttachedImage[]>([]);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ id: string; screenshots: number } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveCustomUrl = (val: string) => {
    setCustomBridgeUrl(val);
    try {
      if (val.trim()) localStorage.setItem(BRIDGE_URL_STORAGE_KEY, val.trim());
      else localStorage.removeItem(BRIDGE_URL_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleLogoutPin = () => {
    setUnlockedPin('');
    setSavedPin('');
    setPinInput('');
    setErrorMsg(null);
    try {
      localStorage.removeItem(PIN_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const postToBridge = async (payload: Record<string, unknown>) => {
    if (!activeBridgeUrl) {
      throw new Error('כתובת שרת הפידבק עדיין לא חוברה (FEEDBACK_BRIDGE_URL).');
    }
    const res = await fetch(activeBridgeUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    let json: Record<string, unknown>;
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      throw new Error('תשובה לא תקינה משרת הפידבק. ודאו שה-Web App פורסם עם גישה ל-Anyone.');
    }
    return json;
  };

  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = pinInput.trim();
    if (!candidate) {
      setErrorMsg('נא להזין סיסמה.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const json = await postToBridge({ action: 'verify', pin: candidate });
      if (!json.ok) {
        setErrorMsg(String(json.error || 'הסיסמה שגויה — נסי שוב.'));
        return;
      }
      setUnlockedPin(candidate);
      if (rememberPin) {
        setSavedPin(candidate);
        try {
          localStorage.setItem(PIN_STORAGE_KEY, candidate);
        } catch {
          // ignore
        }
      }
      setPinInput('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'שגיאת חיבור לשרת.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      setErrorMsg(`אפשר לצרף עד ${MAX_IMAGES} צילומי מסך לכל פידבק.`);
      return;
    }
    const files = Array.from(fileList).slice(0, remaining);
    try {
      const processed = await Promise.all(files.map(compressImageFile));
      setImages((prev) => [...prev, ...processed]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'שגיאה בצירוף התמונה.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setErrorMsg('כתבי בכמה מילים מה תרצי לשפר או לשנות 😊');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const json = await postToBridge({
        action: 'submit',
        pin: unlockedPin,
        subject: subjectName,
        topic: topicTitle,
        screen: screenLabel,
        category,
        message: message.trim(),
        device: detectDeviceLabel(),
        images: images.map((img) => ({
          base64: img.base64,
          mimeType: img.mimeType,
        })),
      });

      if (!json.ok) {
        if (json.code === 'INVALID_PIN') {
          handleLogoutPin();
        }
        setErrorMsg(String(json.error || 'לא הצלחנו לשלוח את הפידבק.'));
        return;
      }

      setSuccessInfo({
        id: String(json.id || ''),
        screenshots: Number(json.screenshotsSaved || 0),
      });
      setMessage('');
      setImages([]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'שגיאה בשליחת הפידבק.');
    } finally {
      setBusy(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setErrorMsg(null);
    setSuccessInfo(null);
  };

  return (
    <>
      {/* Subtle Floating Feedback Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(true);
          setSuccessInfo(null);
          setErrorMsg(null);
        }}
        aria-label="פידבק משתמש — הצעות שיפור ממעיין"
        className="fixed bottom-20 left-3.5 md:bottom-6 md:left-6 z-40 inline-flex items-center gap-2 rounded-full bg-[#14263C] hover:bg-[#1E3756] text-[#F4D38A] border border-[#D4A446]/60 px-3.5 py-2.5 text-xs sm:text-sm font-bold shadow-lg hover:shadow-xl active:scale-95 transition cursor-pointer"
      >
        <MessageSquarePlus className="w-4 h-4 shrink-0" />
        <span>פידבק</span>
      </button>

      {/* Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#14263C]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={handleClose}
        >
          <div
            className="atlas-double-border w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#FFFDF7] p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#E2D4B7] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#14263C] text-[#F4D38A] flex items-center justify-center shrink-0">
                  <MessageSquarePlus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-[#14263C]">
                    פידבק והצעות שיפור — מעיין
                  </h2>
                  <p className="text-xs text-[#4B5868]">
                    מיקום נוכחי: <strong>{subjectName} • {screenLabel}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="סגירה"
                className="rounded-lg p-1.5 text-[#4B5868] hover:bg-[#F3E9D2] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Bridge URL fallback only when env secret isn't set yet */}
            {!envBridgeUrl && (
              <div className="rounded-xl bg-[#FFF6DF] border border-[#D4A446]/60 p-3 space-y-2 text-xs text-[#5C3F0A]">
                <div className="font-bold">הגדרה חד-פעמית (למנהל האתר):</div>
                <p>
                  כתובת ה-Apps Script עדיין לא הוגדרה ב-GitHub Secrets (`FEEDBACK_BRIDGE_URL`). אפשר
                  להדביק כאן זמנית את כתובת ה-Web App לבדיקה:
                </p>
                <input
                  type="url"
                  dir="ltr"
                  value={customBridgeUrl}
                  onChange={(e) => handleSaveCustomUrl(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full rounded-lg border border-[#D4A446] bg-white px-2.5 py-1.5 text-xs text-[#14263C]"
                />
              </div>
            )}

            {/* Success State */}
            {successInfo ? (
              <div className="rounded-2xl bg-[#2D6A4F]/10 border border-[#2D6A4F]/30 p-6 text-center space-y-3">
                <CheckCircle2 className="w-11 h-11 text-[#2D6A4F] mx-auto" />
                <h3 className="text-xl font-bold text-[#14263C]">תודה מעיין! הפידבק נשמר 🙌</h3>
                <p className="text-sm text-[#243447] leading-relaxed">
                  ההערה שלך
                  {successInfo.screenshots > 0
                    ? ` (כולל ${successInfo.screenshots} צילומי מסך)`
                    : ''}{' '}
                  נשמרה ותעבור לסיכום השבועי כדי שנוכל לשפר את האתר.
                </p>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSuccessInfo(null)}
                    className="rounded-xl bg-[#14263C] text-[#FAF5E8] px-4 py-2 text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    שלחי עוד הערה
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-xl border border-[#E2D4B7] bg-white text-[#14263C] px-4 py-2 text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    חזרה ללימוד
                  </button>
                </div>
              </div>
            ) : !unlockedPin ? (
              /* PIN Gate (verified server-side only) */
              <form onSubmit={handleVerifyPin} className="space-y-4">
                <div className="rounded-xl bg-[#FAF5E8] border border-[#E2D4B7] p-4 space-y-2 text-sm text-[#243447]">
                  <div className="flex items-center gap-2 font-bold text-[#14263C]">
                    <Lock className="w-4 h-4 text-[#B8862D]" />
                    כניסה מאובטחת לפידבק
                  </div>
                  <p className="text-xs text-[#4B5868]">
                    הזיני את הסיסמה שאבא נתן לך (היא נבדקת מול השרת ולא שמורה בקוד האתר).
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-[#14263C]">סיסמה:</label>
                  <input
                    type="password"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="הזיני סיסמה..."
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-[#E2D4B7] bg-white px-3.5 py-2.5 text-sm text-[#14263C] focus:outline-none focus:border-[#B8862D]"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#14263C] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberPin}
                    onChange={(e) => setRememberPin(e.target.checked)}
                    className="accent-[#14263C] w-4 h-4"
                  />
                  זכור סיסמה במכשיר הזה (כדי שלא אצטרך להקליד בכל פעם)
                </label>

                {errorMsg && (
                  <div className="rounded-xl bg-[#B84A39]/12 border border-[#B84A39]/35 px-3.5 py-2.5 text-xs sm:text-sm text-[#8F3223] font-medium">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#14263C] hover:bg-[#1E3756] text-[#FAF5E8] font-bold py-3 text-sm disabled:opacity-60 transition cursor-pointer"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                  {busy ? 'בודק סיסמה...' : 'המשך לטופס הפידבק'}
                </button>
              </form>
            ) : (
              /* Feedback Form */
              <form onSubmit={handleSubmitFeedback} className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#4B5868]">
                  <span>בחרי סוג הערה:</span>
                  {savedPin && (
                    <button
                      type="button"
                      onClick={handleLogoutPin}
                      className="inline-flex items-center gap-1 text-[#B84A39] hover:underline font-semibold cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      נתק סיסמה
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold text-right transition cursor-pointer ${
                        category === cat.id
                          ? 'bg-[#14263C] text-[#FAF5E8] border-[#14263C]'
                          : 'bg-[#FAF5E8] text-[#14263C] border-[#E2D4B7] hover:border-[#B8862D]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#14263C]">
                    מה ההערה או רעיון השיפור שלך?
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="למשל: בכרטיסייה של ועידת ברלין כדאי להוסיף עוד דוגמה / השאלה במבחן הבזק לא הייתה ברורה..."
                    className="w-full rounded-xl border border-[#E2D4B7] bg-white p-3 text-sm text-[#14263C] focus:outline-none focus:border-[#B8862D] leading-relaxed"
                  />
                </div>

                {/* Screenshot Uploader */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#14263C]">
                      צילומי מסך (אופציונלי — עד {MAX_IMAGES})
                    </span>
                    {images.length < MAX_IMAGES && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#F3E9D2] hover:bg-[#E7D8B6] px-3 py-1.5 text-xs font-bold text-[#14263C] cursor-pointer"
                      >
                        <ImagePlus className="w-3.5 h-3.5 text-[#B8862D]" />
                        הוסיפי תמונה
                      </button>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleAddFiles(e.target.files)}
                    className="hidden"
                  />

                  {images.length > 0 && (
                    <div className="grid grid-cols-3 gap-2">
                      {images.map((img) => (
                        <div
                          key={img.id}
                          className="relative rounded-xl overflow-hidden border border-[#E2D4B7] bg-[#FAF5E8] aspect-square"
                        >
                          <img
                            src={img.previewUrl}
                            alt={img.name}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setImages((prev) => prev.filter((x) => x.id !== img.id))}
                            aria-label="הסר תמונה"
                            className="absolute top-1 left-1 rounded-full bg-[#14263C]/85 text-white p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {errorMsg && (
                  <div className="rounded-xl bg-[#B84A39]/12 border border-[#B84A39]/35 px-3.5 py-2.5 text-xs sm:text-sm text-[#8F3223] font-medium">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2D6A4F] hover:bg-[#23543E] text-white font-bold py-3 text-sm disabled:opacity-60 transition cursor-pointer"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {busy ? 'שולח פידבק...' : 'שלחי פידבק'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
